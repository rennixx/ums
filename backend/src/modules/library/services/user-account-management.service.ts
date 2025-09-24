import { Injectable, BadRequestException, NotFoundException, ConflictException, Logger } from '@nestjs/common';

// Enums
export enum PatronType {
  UNDERGRADUATE = 'undergraduate',
  GRADUATE = 'graduate',
  FACULTY = 'faculty',
  STAFF = 'staff',
  VISITING_SCHOLAR = 'visiting_scholar',
  COMMUNITY = 'community',
  ALUMNI = 'alumni',
  INTERLIBRARY = 'interlibrary',
  GUEST = 'guest',
  EMERITUS = 'emeritus'
}

export enum AccountStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  EXPIRED = 'expired',
  BLOCKED = 'blocked',
  PENDING_VERIFICATION = 'pending_verification',
  PENDING_APPROVAL = 'pending_approval'
}

export enum RestrictionType {
  CHECKOUT = 'checkout',
  RENEWAL = 'renewal',
  HOLD = 'hold',
  COMPUTER_ACCESS = 'computer_access',
  FULL_ACCESS = 'full_access',
  DIGITAL_ACCESS = 'digital_access',
  INTERLIBRARY_LOAN = 'interlibrary_loan',
  STUDY_ROOM = 'study_room'
}

export enum NotificationPreference {
  EMAIL = 'email',
  SMS = 'sms',
  PHONE = 'phone',
  PUSH = 'push',
  POSTAL_MAIL = 'postal_mail',
  IN_PERSON = 'in_person'
}

export enum NotificationTrigger {
  DUE_SOON = 'due_soon',
  OVERDUE = 'overdue',
  HOLD_AVAILABLE = 'hold_available',
  HOLD_EXPIRED = 'hold_expired',
  FINE_NOTICE = 'fine_notice',
  ACCOUNT_EXPIRING = 'account_expiring',
  NEW_MATERIALS = 'new_materials',
  SYSTEM_MAINTENANCE = 'system_maintenance',
  POLICY_UPDATES = 'policy_updates'
}

export enum PrivacyLevel {
  PUBLIC = 'public',
  FRIENDS = 'friends',
  PRIVATE = 'private'
}

export enum AccountChangeType {
  PROFILE_UPDATE = 'profile_update',
  STATUS_CHANGE = 'status_change',
  RESTRICTION_ADDED = 'restriction_added',
  RESTRICTION_REMOVED = 'restriction_removed',
  PASSWORD_CHANGE = 'password_change',
  PREFERENCES_UPDATE = 'preferences_update',
  VERIFICATION = 'verification',
  SUSPENSION = 'suspension',
  REACTIVATION = 'reactivation'
}

export enum VerificationMethod {
  EMAIL = 'email',
  PHONE = 'phone',
  IN_PERSON = 'in_person',
  DOCUMENT_UPLOAD = 'document_upload',
  INSTITUTIONAL_VERIFICATION = 'institutional_verification'
}

// Interfaces
interface LibraryPatron {
  id: string;
  userId: string;
  patronType: PatronType;
  status: AccountStatus;
  barcode: string;
  cardNumber: string;
  issuedDate: Date;
  expirationDate: Date;
  renewalDate?: Date;
  homeLibrary: string;
  department?: string;
  institution: string;
  studentId?: string;
  employeeId?: string;
  profile: PatronProfile;
  statistics: PatronStatistics;
  restrictions: PatronRestriction[];
  preferences: PatronPreferences;
  borrowingHistory: BorrowingRecord[];
  fineHistory: FineRecord[];
  verificationStatus: VerificationStatus;
  emergencyContact?: EmergencyContact;
  notes: PatronNote[];
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  lastActivity: Date;
}

interface PatronProfile {
  firstName: string;
  lastName: string;
  middleName?: string;
  preferredName?: string;
  email: string;
  alternateEmail?: string;
  phone: string;
  alternatePhone?: string;
  address: Address;
  alternateAddress?: Address;
  dateOfBirth?: Date;
  gender?: string;
  nationality?: string;
  languagePreference: string;
  accessibilityNeeds?: string[];
  profilePhoto?: string;
  biography?: string;
  researchInterests?: string[];
  socialMediaProfiles?: Record<string, string>;
  website?: string;
  orcidId?: string;
  privacySettings: PrivacySettings;
}

interface Address {
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isValid: boolean;
  lastVerified?: Date;
}

interface PrivacySettings {
  profileVisibility: PrivacyLevel;
  emailVisibility: PrivacyLevel;
  phoneVisibility: PrivacyLevel;
  addressVisibility: PrivacyLevel;
  borrowingHistoryVisibility: PrivacyLevel;
  readingListVisibility: PrivacyLevel;
  allowDirectoryListing: boolean;
  allowResearcherContact: boolean;
  shareUsageStatistics: boolean;
}

interface PatronStatistics {
  totalCheckouts: number;
  currentCheckouts: number;
  totalRenewals: number;
  totalHolds: number;
  currentHolds: number;
  totalFines: number;
  currentFines: number;
  totalOverdueItems: number;
  averageLoanPeriod: number;
  favoriteAuthors: Array<{ author: string; checkouts: number }>;
  favoriteSubjects: Array<{ subject: string; checkouts: number }>;
  readingLevel: string;
  preferredFormats: Array<{ format: string; percentage: number }>;
  libraryUsagePattern: UsagePattern;
  socialReading: SocialReadingStats;
  achievements: PatronAchievement[];
  milestones: PatronMilestone[];
}

interface UsagePattern {
  mostActiveHours: number[];
  mostActiveDays: string[];
  preferredLocations: Array<{ location: string; visits: number }>;
  seasonalTrends: Record<string, number>;
  deviceUsage: Record<string, number>;
}

interface SocialReadingStats {
  reviewsWritten: number;
  ratingsGiven: number;
  recommendationsMade: number;
  discussionsParticipated: number;
  followersCount: number;
  followingCount: number;
}

interface PatronAchievement {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  category: string;
  earnedDate: Date;
  criteria: Record<string, any>;
  isVisible: boolean;
}

interface PatronMilestone {
  id: string;
  type: 'checkouts' | 'holds' | 'duration' | 'subjects' | 'formats';
  value: number;
  description: string;
  achievedDate: Date;
}

interface PatronRestriction {
  id: string;
  type: RestrictionType;
  reason: string;
  description?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
  isAppealable: boolean;
  createdBy: string;
  modifiedBy?: string;
  notes?: string;
  appealDeadline?: Date;
  automaticRemoval: boolean;
  conditions?: string[];
  relatedIncidents?: string[];
}

interface PatronPreferences {
  language: string;
  timezone: string;
  dateFormat: string;
  defaultPickupLocation: string;
  holdShelfDuration: number;
  autoRenewal: boolean;
  reminderSettings: ReminderSettings;
  notificationPreferences: NotificationSettings;
  searchPreferences: SearchPreferences;
  displayPreferences: DisplayPreferences;
  accessibilityPreferences: AccessibilityPreferences;
  recommendationSettings: RecommendationSettings;
}

interface ReminderSettings {
  dueDateReminder: boolean;
  reminderDaysBefore: number;
  holdAvailableReminder: boolean;
  overdueReminder: boolean;
  fineReminder: boolean;
  accountExpirationReminder: boolean;
  preferredMethod: NotificationPreference;
  preferredTime: string;
  weekendReminders: boolean;
}

interface NotificationSettings {
  preferences: Record<NotificationTrigger, NotificationPreference[]>;
  frequency: 'immediate' | 'daily' | 'weekly' | 'monthly';
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
  groupDigests: boolean;
  marketingOptIn: boolean;
  researchOptIn: boolean;
}

interface SearchPreferences {
  defaultSearchFields: string[];
  preferredSort: string;
  resultsPerPage: number;
  savedSearches: SavedSearch[];
  searchHistory: SearchHistoryItem[];
  autoComplete: boolean;
  searchSuggestions: boolean;
  showCovers: boolean;
  includeDigitalResources: boolean;
}

interface SavedSearch {
  id: string;
  name: string;
  query: string;
  filters: Record<string, any>;
  alertEnabled: boolean;
  frequency: string;
  lastRun: Date;
  createdAt: Date;
}

interface SearchHistoryItem {
  query: string;
  filters: Record<string, any>;
  resultsCount: number;
  timestamp: Date;
  clickedResults: string[];
}

interface DisplayPreferences {
  theme: 'light' | 'dark' | 'auto';
  fontSize: 'small' | 'medium' | 'large' | 'x-large';
  density: 'compact' | 'comfortable' | 'spacious';
  showThumbnails: boolean;
  showDescriptions: boolean;
  defaultView: 'list' | 'grid' | 'card';
  customDashboard: DashboardWidget[];
}

interface DashboardWidget {
  id: string;
  type: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  configuration: Record<string, any>;
  isVisible: boolean;
}

interface AccessibilityPreferences {
  screenReader: boolean;
  highContrast: boolean;
  largeText: boolean;
  audioDescriptions: boolean;
  captionsEnabled: boolean;
  keyboardNavigation: boolean;
  reducedMotion: boolean;
  colorBlindnessSupport: string;
  customCSS?: string;
}

interface RecommendationSettings {
  enabled: boolean;
  basedOnHistory: boolean;
  basedOnRatings: boolean;
  basedOnSimilarUsers: boolean;
  includePopular: boolean;
  includeNewArrivals: boolean;
  subjectWeights: Record<string, number>;
  excludeSubjects: string[];
  maxRecommendations: number;
  diversityFactor: number;
}

interface BorrowingRecord {
  id: string;
  itemId: string;
  title: string;
  author: string;
  isbn?: string;
  checkoutDate: Date;
  dueDate: Date;
  returnDate?: Date;
  renewalCount: number;
  fineAmount: number;
  location: string;
  format: string;
  rating?: number;
  review?: string;
  isPrivate: boolean;
  tags: string[];
}

interface FineRecord {
  id: string;
  type: 'overdue' | 'lost' | 'damaged' | 'processing' | 'other';
  amount: number;
  description: string;
  itemId?: string;
  itemTitle?: string;
  dateAssessed: Date;
  datePaid?: Date;
  paymentMethod?: string;
  transactionId?: string;
  waived: boolean;
  waivedBy?: string;
  waivedReason?: string;
  notes?: string;
}

interface VerificationStatus {
  isVerified: boolean;
  method: VerificationMethod;
  verifiedBy: string;
  verificationDate: Date;
  documentType?: string;
  documentNumber?: string;
  expirationDate?: Date;
  notes?: string;
  requiresReverification: boolean;
  reverificationDate?: Date;
}

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  address?: Address;
  isPrimary: boolean;
}

interface PatronNote {
  id: string;
  type: 'general' | 'restriction' | 'incident' | 'appeal' | 'verification';
  content: string;
  isPublic: boolean;
  priority: 'low' | 'medium' | 'high';
  createdBy: string;
  createdAt: Date;
  expirationDate?: Date;
  relatedTicket?: string;
  attachments?: string[];
}

interface AccountActivity {
  id: string;
  patronId: string;
  activityType: string;
  description: string;
  metadata: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  location?: string;
  sessionId?: string;
  timestamp: Date;
  severity: 'info' | 'warning' | 'error';
}

interface PatronGroup {
  id: string;
  name: string;
  description: string;
  type: 'academic' | 'research' | 'social' | 'administrative';
  members: string[]; // patron IDs
  administrators: string[];
  isPublic: boolean;
  permissions: string[];
  settings: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

interface AccountAudit {
  id: string;
  patronId: string;
  changeType: AccountChangeType;
  oldValues: Record<string, any>;
  newValues: Record<string, any>;
  changedBy: string;
  reason?: string;
  timestamp: Date;
  ipAddress?: string;
  approved: boolean;
  approvedBy?: string;
  approvalDate?: Date;
}

@Injectable()
export class UserAccountManagementService {
  private readonly logger = new Logger(UserAccountManagementService.name);

  // Account Creation and Management
  async createPatronAccount(accountData: {
    userId: string;
    patronType: PatronType;
    profile: Partial<PatronProfile>;
    institution: string;
    department?: string;
    studentId?: string;
    employeeId?: string;
    homeLibrary: string;
    expirationDate: Date;
    verificationMethod?: VerificationMethod;
    emergencyContact?: EmergencyContact;
  }): Promise<LibraryPatron> {
    try {
      // Validate user doesn't already have a patron account
      const existingPatron = await this.getPatronByUserId(accountData.userId);
      if (existingPatron) {
        throw new ConflictException('User already has a patron account');
      }

      // Generate unique identifiers
      const barcode = await this.generateUniqueBarcode();
      const cardNumber = await this.generateUniqueCardNumber();

      // Set default preferences
      const defaultPreferences = await this.getDefaultPreferences(accountData.patronType);

      // Create patron account
      const patron: LibraryPatron = {
        id: this.generateId('patron'),
        userId: accountData.userId,
        patronType: accountData.patronType,
        status: AccountStatus.PENDING_VERIFICATION,
        barcode,
        cardNumber,
        issuedDate: new Date(),
        expirationDate: accountData.expirationDate,
        homeLibrary: accountData.homeLibrary,
        department: accountData.department,
        institution: accountData.institution,
        studentId: accountData.studentId,
        employeeId: accountData.employeeId,
        profile: {
          ...accountData.profile,
          privacySettings: this.getDefaultPrivacySettings()
        } as PatronProfile,
        statistics: this.initializeStatistics(),
        restrictions: [],
        preferences: defaultPreferences,
        borrowingHistory: [],
        fineHistory: [],
        verificationStatus: {
          isVerified: false,
          method: accountData.verificationMethod || VerificationMethod.EMAIL,
          verifiedBy: '',
          verificationDate: new Date(),
          requiresReverification: false
        },
        emergencyContact: accountData.emergencyContact,
        notes: [],
        tags: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        lastActivity: new Date()
      };

      // Create verification task
      await this.initiateAccountVerification(patron.id, patron.verificationStatus.method);

      // Send welcome notification
      await this.sendWelcomeNotification(patron);

      // Log account creation
      await this.logAccountActivity(patron.id, 'account_created', 'New patron account created', {
        patronType: accountData.patronType,
        verificationMethod: accountData.verificationMethod
      });

      this.logger.log(`Patron account created: ${patron.id} for user ${accountData.userId}`);
      return patron;
    } catch (error) {
      throw new BadRequestException(`Account creation failed: ${error.message}`);
    }
  }

  async updatePatronProfile(patronId: string, updates: Partial<PatronProfile>, updatedBy: string): Promise<LibraryPatron> {
    try {
      const patron = await this.getPatron(patronId);
      const oldProfile = { ...patron.profile };

      // Validate updates
      await this.validateProfileUpdates(updates);

      // Apply updates
      patron.profile = {
        ...patron.profile,
        ...updates,
        privacySettings: {
          ...patron.profile.privacySettings,
          ...updates.privacySettings
        }
      };

      patron.updatedAt = new Date();

      // Check if email or phone changed (requires re-verification)
      if (updates.email && updates.email !== oldProfile.email) {
        patron.verificationStatus.requiresReverification = true;
        await this.initiateEmailVerification(patronId, updates.email);
      }

      if (updates.phone && updates.phone !== oldProfile.phone) {
        await this.initiatePhoneVerification(patronId, updates.phone);
      }

      // Log changes
      await this.auditAccountChange(patronId, AccountChangeType.PROFILE_UPDATE, oldProfile, patron.profile, updatedBy);

      // Update patron record
      await this.savePatron(patron);

      this.logger.log(`Patron profile updated: ${patronId} by ${updatedBy}`);
      return patron;
    } catch (error) {
      throw new BadRequestException(`Profile update failed: ${error.message}`);
    }
  }

  async updatePatronStatus(patronId: string, newStatus: AccountStatus, updatedBy: string, reason?: string): Promise<LibraryPatron> {
    try {
      const patron = await this.getPatron(patronId);
      const oldStatus = patron.status;

      // Validate status transition
      await this.validateStatusTransition(oldStatus, newStatus);

      // Handle status-specific logic
      await this.processStatusChange(patron, newStatus, reason);

      patron.status = newStatus;
      patron.updatedAt = new Date();

      // Add system note for status change
      await this.addPatronNote(patronId, {
        type: 'general',
        content: `Status changed from ${oldStatus} to ${newStatus}. Reason: ${reason || 'Not specified'}`,
        isPublic: false,
        priority: 'medium',
        createdBy: updatedBy
      });

      // Log audit trail
      await this.auditAccountChange(patronId, AccountChangeType.STATUS_CHANGE, 
        { status: oldStatus }, { status: newStatus }, updatedBy, reason);

      // Send notifications if needed
      await this.sendStatusChangeNotification(patron, oldStatus, newStatus);

      // Update patron record
      await this.savePatron(patron);

      this.logger.log(`Patron status changed: ${patronId} from ${oldStatus} to ${newStatus} by ${updatedBy}`);
      return patron;
    } catch (error) {
      throw new BadRequestException(`Status update failed: ${error.message}`);
    }
  }

  // Restriction Management
  async addPatronRestriction(patronId: string, restriction: {
    type: RestrictionType;
    reason: string;
    description?: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    endDate?: Date;
    isAppealable?: boolean;
    conditions?: string[];
    automaticRemoval?: boolean;
  }, addedBy: string): Promise<PatronRestriction> {
    try {
      const patron = await this.getPatron(patronId);

      // Check for duplicate restrictions
      const existing = patron.restrictions.find(r => 
        r.type === restriction.type && r.isActive && 
        (!r.endDate || r.endDate > new Date())
      );

      if (existing) {
        throw new ConflictException(`Active ${restriction.type} restriction already exists`);
      }

      const newRestriction: PatronRestriction = {
        id: this.generateId('restriction'),
        type: restriction.type,
        reason: restriction.reason,
        description: restriction.description,
        severity: restriction.severity,
        startDate: new Date(),
        endDate: restriction.endDate,
        isActive: true,
        isAppealable: restriction.isAppealable ?? true,
        createdBy: addedBy,
        automaticRemoval: restriction.automaticRemoval ?? false,
        conditions: restriction.conditions || []
      };

      patron.restrictions.push(newRestriction);
      patron.updatedAt = new Date();

      // Add system note
      await this.addPatronNote(patronId, {
        type: 'restriction',
        content: `${restriction.type} restriction added: ${restriction.reason}`,
        isPublic: false,
        priority: restriction.severity === 'critical' ? 'high' : 'medium',
        createdBy: addedBy
      });

      // Send notification to patron
      await this.sendRestrictionNotification(patron, newRestriction, 'added');

      // Log audit trail
      await this.auditAccountChange(patronId, AccountChangeType.RESTRICTION_ADDED, 
        {}, newRestriction, addedBy, restriction.reason);

      // Update patron record
      await this.savePatron(patron);

      this.logger.log(`Restriction added to patron ${patronId}: ${restriction.type} by ${addedBy}`);
      return newRestriction;
    } catch (error) {
      throw new BadRequestException(`Failed to add restriction: ${error.message}`);
    }
  }

  async removePatronRestriction(patronId: string, restrictionId: string, removedBy: string, reason?: string): Promise<void> {
    try {
      const patron = await this.getPatron(patronId);
      const restriction = patron.restrictions.find(r => r.id === restrictionId);

      if (!restriction) {
        throw new NotFoundException('Restriction not found');
      }

      if (!restriction.isActive) {
        throw new BadRequestException('Restriction is already inactive');
      }

      // Deactivate restriction
      restriction.isActive = false;
      restriction.modifiedBy = removedBy;
      restriction.notes = reason || 'Restriction removed';

      patron.updatedAt = new Date();

      // Add system note
      await this.addPatronNote(patronId, {
        type: 'restriction',
        content: `${restriction.type} restriction removed: ${reason || 'No reason specified'}`,
        isPublic: false,
        priority: 'medium',
        createdBy: removedBy
      });

      // Send notification to patron
      await this.sendRestrictionNotification(patron, restriction, 'removed');

      // Log audit trail
      await this.auditAccountChange(patronId, AccountChangeType.RESTRICTION_REMOVED, 
        restriction, { ...restriction, isActive: false }, removedBy, reason);

      // Update patron record
      await this.savePatron(patron);

      this.logger.log(`Restriction removed from patron ${patronId}: ${restrictionId} by ${removedBy}`);
    } catch (error) {
      throw new BadRequestException(`Failed to remove restriction: ${error.message}`);
    }
  }

  // Preferences Management
  async updatePatronPreferences(patronId: string, preferences: Partial<PatronPreferences>): Promise<PatronPreferences> {
    try {
      const patron = await this.getPatron(patronId);
      const oldPreferences = { ...patron.preferences };

      // Validate preferences
      await this.validatePreferences(preferences);

      // Merge preferences
      patron.preferences = {
        ...patron.preferences,
        ...preferences,
        notificationPreferences: {
          ...patron.preferences.notificationPreferences,
          ...preferences.notificationPreferences
        },
        searchPreferences: {
          ...patron.preferences.searchPreferences,
          ...preferences.searchPreferences
        },
        displayPreferences: {
          ...patron.preferences.displayPreferences,
          ...preferences.displayPreferences
        },
        accessibilityPreferences: {
          ...patron.preferences.accessibilityPreferences,
          ...preferences.accessibilityPreferences
        },
        recommendationSettings: {
          ...patron.preferences.recommendationSettings,
          ...preferences.recommendationSettings
        }
      };

      patron.updatedAt = new Date();

      // Log changes
      await this.auditAccountChange(patronId, AccountChangeType.PREFERENCES_UPDATE, 
        oldPreferences, patron.preferences, patronId);

      // Update patron record
      await this.savePatron(patron);

      this.logger.log(`Preferences updated for patron ${patronId}`);
      return patron.preferences;
    } catch (error) {
      throw new BadRequestException(`Preferences update failed: ${error.message}`);
    }
  }

  // Verification Management
  async verifyPatronAccount(patronId: string, verificationData: {
    method: VerificationMethod;
    verifiedBy: string;
    documentType?: string;
    documentNumber?: string;
    notes?: string;
  }): Promise<LibraryPatron> {
    try {
      const patron = await this.getPatron(patronId);

      // Update verification status
      patron.verificationStatus = {
        isVerified: true,
        method: verificationData.method,
        verifiedBy: verificationData.verifiedBy,
        verificationDate: new Date(),
        documentType: verificationData.documentType,
        documentNumber: verificationData.documentNumber,
        notes: verificationData.notes,
        requiresReverification: false
      };

      // Update account status if pending verification
      if (patron.status === AccountStatus.PENDING_VERIFICATION) {
        patron.status = AccountStatus.ACTIVE;
      }

      patron.updatedAt = new Date();

      // Add verification note
      await this.addPatronNote(patronId, {
        type: 'verification',
        content: `Account verified using ${verificationData.method} by ${verificationData.verifiedBy}`,
        isPublic: false,
        priority: 'medium',
        createdBy: verificationData.verifiedBy
      });

      // Send verification confirmation
      await this.sendVerificationConfirmation(patron);

      // Log audit trail
      await this.auditAccountChange(patronId, AccountChangeType.VERIFICATION, 
        { isVerified: false }, { isVerified: true }, verificationData.verifiedBy);

      // Update patron record
      await this.savePatron(patron);

      this.logger.log(`Patron account verified: ${patronId} by ${verificationData.verifiedBy}`);
      return patron;
    } catch (error) {
      throw new BadRequestException(`Account verification failed: ${error.message}`);
    }
  }

  // Statistics and Analytics
  async getPatronStatistics(patronId: string, includePrivate: boolean = false): Promise<PatronStatistics> {
    try {
      const patron = await this.getPatron(patronId);

      // Check privacy settings
      if (!includePrivate && patron.profile.privacySettings.shareUsageStatistics === false) {
        return this.getAnonymizedStatistics();
      }

      // Calculate real-time statistics
      const updatedStats = await this.calculatePatronStatistics(patronId);

      // Update patron record with latest stats
      patron.statistics = updatedStats;
      patron.updatedAt = new Date();
      await this.savePatron(patron);

      return updatedStats;
    } catch (error) {
      throw new BadRequestException(`Failed to get patron statistics: ${error.message}`);
    }
  }

  async updatePatronStatistics(patronId: string): Promise<void> {
    try {
      const patron = await this.getPatron(patronId);
      
      // Recalculate statistics from transaction history
      const stats = await this.calculatePatronStatistics(patronId);
      
      patron.statistics = stats;
      patron.updatedAt = new Date();
      
      await this.savePatron(patron);
      
      this.logger.debug(`Updated statistics for patron ${patronId}`);
    } catch (error) {
      this.logger.error(`Failed to update patron statistics: ${error.message}`);
    }
  }

  // Account Search and Retrieval
  async searchPatrons(searchParams: {
    query?: string;
    patronType?: PatronType;
    status?: AccountStatus;
    institution?: string;
    department?: string;
    hasRestrictions?: boolean;
    hasOverdueItems?: boolean;
    lastActivityBefore?: Date;
    lastActivityAfter?: Date;
    limit?: number;
    offset?: number;
  }): Promise<{
    patrons: LibraryPatron[];
    totalCount: number;
  }> {
    try {
      // Mock search implementation
      const allPatrons = await this.getAllPatrons();
      let filteredPatrons = allPatrons;

      // Apply filters
      if (searchParams.query) {
        const query = searchParams.query.toLowerCase();
        filteredPatrons = filteredPatrons.filter(p => 
          p.profile.firstName.toLowerCase().includes(query) ||
          p.profile.lastName.toLowerCase().includes(query) ||
          p.profile.email.toLowerCase().includes(query) ||
          p.cardNumber.includes(query) ||
          p.barcode.includes(query)
        );
      }

      if (searchParams.patronType) {
        filteredPatrons = filteredPatrons.filter(p => p.patronType === searchParams.patronType);
      }

      if (searchParams.status) {
        filteredPatrons = filteredPatrons.filter(p => p.status === searchParams.status);
      }

      if (searchParams.hasRestrictions) {
        filteredPatrons = filteredPatrons.filter(p => 
          p.restrictions.some(r => r.isActive && (!r.endDate || r.endDate > new Date()))
        );
      }

      // Apply pagination
      const limit = searchParams.limit || 50;
      const offset = searchParams.offset || 0;
      const paginatedPatrons = filteredPatrons.slice(offset, offset + limit);

      return {
        patrons: paginatedPatrons,
        totalCount: filteredPatrons.length
      };
    } catch (error) {
      throw new BadRequestException(`Patron search failed: ${error.message}`);
    }
  }

  async getPatron(patronId: string): Promise<LibraryPatron> {
    try {
      // Mock patron retrieval
      return {
        id: patronId,
        userId: 'user_001',
        patronType: PatronType.UNDERGRADUATE,
        status: AccountStatus.ACTIVE,
        barcode: '31234567890123',
        cardNumber: 'LIB001234',
        issuedDate: new Date('2024-01-15'),
        expirationDate: new Date('2025-12-31'),
        homeLibrary: 'Main Library',
        department: 'Computer Science',
        institution: 'University of Knowledge',
        studentId: 'ST2024001',
        profile: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@university.edu',
          phone: '+1-555-123-4567',
          address: {
            street1: '123 University Ave',
            city: 'Knowledge City',
            state: 'CA',
            zipCode: '90210',
            country: 'USA',
            isValid: true
          },
          languagePreference: 'en',
          privacySettings: this.getDefaultPrivacySettings()
        },
        statistics: this.initializeStatistics(),
        restrictions: [],
        preferences: await this.getDefaultPreferences(PatronType.UNDERGRADUATE),
        borrowingHistory: [],
        fineHistory: [],
        verificationStatus: {
          isVerified: true,
          method: VerificationMethod.EMAIL,
          verifiedBy: 'system',
          verificationDate: new Date('2024-01-15'),
          requiresReverification: false
        },
        notes: [],
        tags: [],
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-20'),
        lastActivity: new Date()
      };
    } catch (error) {
      throw new NotFoundException(`Patron not found: ${error.message}`);
    }
  }

  // Account Activity and Audit
  async getAccountActivity(patronId: string, options?: {
    activityType?: string;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<AccountActivity[]> {
    try {
      // Mock activity retrieval
      return [
        {
          id: 'activity_001',
          patronId,
          activityType: 'login',
          description: 'User logged into library account',
          metadata: { source: 'web', location: 'Main Library' },
          ipAddress: '192.168.1.100',
          timestamp: new Date(),
          severity: 'info'
        }
      ];
    } catch (error) {
      throw new BadRequestException(`Failed to get account activity: ${error.message}`);
    }
  }

  async getAccountAuditTrail(patronId: string, options?: {
    changeType?: AccountChangeType;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): Promise<AccountAudit[]> {
    try {
      // Mock audit trail retrieval
      return [
        {
          id: 'audit_001',
          patronId,
          changeType: AccountChangeType.PROFILE_UPDATE,
          oldValues: { email: 'old@university.edu' },
          newValues: { email: 'new@university.edu' },
          changedBy: 'patron_001',
          timestamp: new Date(),
          approved: true,
          approvedBy: 'system'
        }
      ];
    } catch (error) {
      throw new BadRequestException(`Failed to get audit trail: ${error.message}`);
    }
  }

  // Bulk Operations
  async bulkUpdatePatrons(patronIds: string[], updates: {
    status?: AccountStatus;
    patronType?: PatronType;
    expirationDate?: Date;
    homeLibrary?: string;
    tags?: string[];
  }, updatedBy: string): Promise<{
    successful: string[];
    failed: Array<{ patronId: string; error: string }>;
  }> {
    try {
      const results = {
        successful: [] as string[],
        failed: [] as Array<{ patronId: string; error: string }>
      };

      for (const patronId of patronIds) {
        try {
          const patron = await this.getPatron(patronId);
          
          if (updates.status) {
            await this.updatePatronStatus(patronId, updates.status, updatedBy, 'Bulk update');
          }
          
          if (updates.expirationDate) {
            patron.expirationDate = updates.expirationDate;
          }
          
          if (updates.homeLibrary) {
            patron.homeLibrary = updates.homeLibrary;
          }
          
          if (updates.tags) {
            patron.tags = [...new Set([...patron.tags, ...updates.tags])];
          }
          
          patron.updatedAt = new Date();
          await this.savePatron(patron);
          
          results.successful.push(patronId);
        } catch (error) {
          results.failed.push({ patronId, error: error.message });
        }
      }

      this.logger.log(`Bulk update completed: ${results.successful.length} successful, ${results.failed.length} failed`);
      return results;
    } catch (error) {
      throw new BadRequestException(`Bulk update failed: ${error.message}`);
    }
  }

  // Private helper methods
  private async getPatronByUserId(userId: string): Promise<LibraryPatron | null> {
    // Mock implementation
    return null;
  }

  private async generateUniqueBarcode(): Promise<string> {
    return `31234${Date.now().toString().slice(-8)}`;
  }

  private async generateUniqueCardNumber(): Promise<string> {
    return `LIB${Date.now().toString().slice(-6)}`;
  }

  private async getDefaultPreferences(patronType: PatronType): Promise<PatronPreferences> {
    return {
      language: 'en',
      timezone: 'America/New_York',
      dateFormat: 'MM/DD/YYYY',
      defaultPickupLocation: 'Main Library',
      holdShelfDuration: 7,
      autoRenewal: true,
      reminderSettings: {
        dueDateReminder: true,
        reminderDaysBefore: 3,
        holdAvailableReminder: true,
        overdueReminder: true,
        fineReminder: true,
        accountExpirationReminder: true,
        preferredMethod: NotificationPreference.EMAIL,
        preferredTime: '09:00',
        weekendReminders: false
      },
      notificationPreferences: {
        preferences: {
          [NotificationTrigger.DUE_SOON]: [NotificationPreference.EMAIL],
          [NotificationTrigger.OVERDUE]: [NotificationPreference.EMAIL, NotificationPreference.SMS],
          [NotificationTrigger.HOLD_AVAILABLE]: [NotificationPreference.EMAIL],
          [NotificationTrigger.FINE_NOTICE]: [NotificationPreference.EMAIL]
        } as Record<NotificationTrigger, NotificationPreference[]>,
        frequency: 'immediate',
        quietHours: {
          enabled: true,
          startTime: '22:00',
          endTime: '08:00'
        },
        groupDigests: false,
        marketingOptIn: false,
        researchOptIn: false
      },
      searchPreferences: {
        defaultSearchFields: ['title', 'author', 'subject'],
        preferredSort: 'relevance',
        resultsPerPage: 20,
        savedSearches: [],
        searchHistory: [],
        autoComplete: true,
        searchSuggestions: true,
        showCovers: true,
        includeDigitalResources: true
      },
      displayPreferences: {
        theme: 'light',
        fontSize: 'medium',
        density: 'comfortable',
        showThumbnails: true,
        showDescriptions: true,
        defaultView: 'list',
        customDashboard: []
      },
      accessibilityPreferences: {
        screenReader: false,
        highContrast: false,
        largeText: false,
        audioDescriptions: false,
        captionsEnabled: false,
        keyboardNavigation: false,
        reducedMotion: false,
        colorBlindnessSupport: 'none'
      },
      recommendationSettings: {
        enabled: true,
        basedOnHistory: true,
        basedOnRatings: true,
        basedOnSimilarUsers: true,
        includePopular: true,
        includeNewArrivals: true,
        subjectWeights: {},
        excludeSubjects: [],
        maxRecommendations: 10,
        diversityFactor: 0.5
      }
    };
  }

  private getDefaultPrivacySettings(): PrivacySettings {
    return {
      profileVisibility: PrivacyLevel.PRIVATE,
      emailVisibility: PrivacyLevel.PRIVATE,
      phoneVisibility: PrivacyLevel.PRIVATE,
      addressVisibility: PrivacyLevel.PRIVATE,
      borrowingHistoryVisibility: PrivacyLevel.PRIVATE,
      readingListVisibility: PrivacyLevel.FRIENDS,
      allowDirectoryListing: false,
      allowResearcherContact: false,
      shareUsageStatistics: true
    };
  }

  private initializeStatistics(): PatronStatistics {
    return {
      totalCheckouts: 0,
      currentCheckouts: 0,
      totalRenewals: 0,
      totalHolds: 0,
      currentHolds: 0,
      totalFines: 0,
      currentFines: 0,
      totalOverdueItems: 0,
      averageLoanPeriod: 0,
      favoriteAuthors: [],
      favoriteSubjects: [],
      readingLevel: 'intermediate',
      preferredFormats: [],
      libraryUsagePattern: {
        mostActiveHours: [],
        mostActiveDays: [],
        preferredLocations: [],
        seasonalTrends: {},
        deviceUsage: {}
      },
      socialReading: {
        reviewsWritten: 0,
        ratingsGiven: 0,
        recommendationsMade: 0,
        discussionsParticipated: 0,
        followersCount: 0,
        followingCount: 0
      },
      achievements: [],
      milestones: []
    };
  }

  private async initiateAccountVerification(patronId: string, method: VerificationMethod): Promise<void> {
    // Mock verification initiation
    this.logger.debug(`Initiated ${method} verification for patron ${patronId}`);
  }

  private async sendWelcomeNotification(patron: LibraryPatron): Promise<void> {
    // Mock welcome notification
    this.logger.debug(`Sent welcome notification to patron ${patron.id}`);
  }

  private async logAccountActivity(patronId: string, type: string, description: string, metadata: Record<string, any>): Promise<void> {
    // Mock activity logging
    this.logger.debug(`Logged activity for patron ${patronId}: ${type}`);
  }

  private async validateProfileUpdates(updates: Partial<PatronProfile>): Promise<void> {
    // Mock validation
    if (updates.email && !this.isValidEmail(updates.email)) {
      throw new BadRequestException('Invalid email format');
    }
  }

  private async validateStatusTransition(oldStatus: AccountStatus, newStatus: AccountStatus): Promise<void> {
    // Define valid transitions
    const validTransitions: Record<AccountStatus, AccountStatus[]> = {
      [AccountStatus.PENDING_VERIFICATION]: [AccountStatus.ACTIVE, AccountStatus.INACTIVE],
      [AccountStatus.ACTIVE]: [AccountStatus.SUSPENDED, AccountStatus.EXPIRED, AccountStatus.INACTIVE],
      [AccountStatus.SUSPENDED]: [AccountStatus.ACTIVE, AccountStatus.BLOCKED],
      [AccountStatus.EXPIRED]: [AccountStatus.ACTIVE],
      [AccountStatus.BLOCKED]: [AccountStatus.ACTIVE, AccountStatus.SUSPENDED],
      [AccountStatus.INACTIVE]: [AccountStatus.ACTIVE],
      [AccountStatus.PENDING_APPROVAL]: [AccountStatus.ACTIVE, AccountStatus.INACTIVE]
    };

    if (!validTransitions[oldStatus]?.includes(newStatus)) {
      throw new BadRequestException(`Invalid status transition from ${oldStatus} to ${newStatus}`);
    }
  }

  private async processStatusChange(patron: LibraryPatron, newStatus: AccountStatus, reason?: string): Promise<void> {
    // Handle status-specific processing
    switch (newStatus) {
      case AccountStatus.SUSPENDED:
      case AccountStatus.BLOCKED:
        // Add temporary restriction
        await this.addSystemRestriction(patron.id, RestrictionType.FULL_ACCESS, reason || 'Account suspended/blocked');
        break;
      
      case AccountStatus.ACTIVE:
        // Remove system restrictions
        await this.removeSystemRestrictions(patron.id);
        break;
    }
  }

  private async addSystemRestriction(patronId: string, type: RestrictionType, reason: string): Promise<void> {
    // Mock system restriction addition
    this.logger.debug(`Added system restriction to patron ${patronId}: ${type}`);
  }

  private async removeSystemRestrictions(patronId: string): Promise<void> {
    // Mock system restriction removal
    this.logger.debug(`Removed system restrictions from patron ${patronId}`);
  }

  private async sendStatusChangeNotification(patron: LibraryPatron, oldStatus: AccountStatus, newStatus: AccountStatus): Promise<void> {
    // Mock status change notification
    this.logger.debug(`Sent status change notification to patron ${patron.id}: ${oldStatus} -> ${newStatus}`);
  }

  private async addPatronNote(patronId: string, noteData: Partial<PatronNote>): Promise<void> {
    // Mock note addition
    this.logger.debug(`Added note to patron ${patronId}: ${noteData.type}`);
  }

  private async auditAccountChange(patronId: string, changeType: AccountChangeType, oldValues: any, newValues: any, changedBy: string, reason?: string): Promise<void> {
    // Mock audit logging
    this.logger.debug(`Audit logged for patron ${patronId}: ${changeType} by ${changedBy}`);
  }

  private async savePatron(patron: LibraryPatron): Promise<void> {
    // Mock patron save
    this.logger.debug(`Saved patron ${patron.id}`);
  }

  private async sendRestrictionNotification(patron: LibraryPatron, restriction: PatronRestriction, action: 'added' | 'removed'): Promise<void> {
    // Mock restriction notification
    this.logger.debug(`Sent restriction ${action} notification to patron ${patron.id}`);
  }

  private async validatePreferences(preferences: Partial<PatronPreferences>): Promise<void> {
    // Mock preference validation
    if (preferences.holdShelfDuration && (preferences.holdShelfDuration < 1 || preferences.holdShelfDuration > 30)) {
      throw new BadRequestException('Hold shelf duration must be between 1 and 30 days');
    }
  }

  private async initiateEmailVerification(patronId: string, email: string): Promise<void> {
    // Mock email verification
    this.logger.debug(`Initiated email verification for patron ${patronId}: ${email}`);
  }

  private async initiatePhoneVerification(patronId: string, phone: string): Promise<void> {
    // Mock phone verification
    this.logger.debug(`Initiated phone verification for patron ${patronId}: ${phone}`);
  }

  private async sendVerificationConfirmation(patron: LibraryPatron): Promise<void> {
    // Mock verification confirmation
    this.logger.debug(`Sent verification confirmation to patron ${patron.id}`);
  }

  private async calculatePatronStatistics(patronId: string): Promise<PatronStatistics> {
    // Mock statistics calculation
    return this.initializeStatistics();
  }

  private getAnonymizedStatistics(): PatronStatistics {
    return {
      ...this.initializeStatistics(),
      totalCheckouts: -1,
      currentCheckouts: -1,
      favoriteAuthors: [],
      favoriteSubjects: []
    };
  }

  private async getAllPatrons(): Promise<LibraryPatron[]> {
    // Mock patron list
    return [];
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}