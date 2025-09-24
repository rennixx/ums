import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

// Interfaces for financial aid system
interface FinancialAidProgram {
  id: string;
  name: string;
  description: string;
  type: 'SCHOLARSHIP' | 'GRANT' | 'LOAN' | 'WORK_STUDY' | 'FELLOWSHIP' | 'ASSISTANTSHIP' | 'EMERGENCY_AID';
  fundingSource: 'FEDERAL' | 'STATE' | 'INSTITUTIONAL' | 'PRIVATE' | 'EXTERNAL';
  isActive: boolean;
  applicationRequired: boolean;
  isNeedBased: boolean;
  isMeritBased: boolean;
  isRenewable: boolean;
  eligibilityCriteria: EligibilityCriteria;
  awardDetails: AwardDetails;
  applicationPeriod: ApplicationPeriod;
  disbursementSchedule: DisbursementSchedule;
  requirements: AidRequirement[];
  documentRequirements: DocumentRequirement[];
  restrictions: AidRestriction[];
  statistics: ProgramStatistics;
  createdAt: Date;
  updatedAt: Date;
}

interface EligibilityCriteria {
  academicRequirements: {
    minimumGPA?: number;
    minimumCredits?: number;
    academicLevel?: ('FRESHMAN' | 'SOPHOMORE' | 'JUNIOR' | 'SENIOR' | 'GRADUATE' | 'DOCTORAL')[];
    programs?: string[];
    majors?: string[];
    enrollmentStatus?: ('FULL_TIME' | 'PART_TIME' | 'HALF_TIME')[];
  };
  financialRequirements: {
    maximumEFC?: number; // Expected Family Contribution
    maximumIncome?: number;
    maximumAssets?: number;
    needBasedRequired?: boolean;
    fafsaRequired?: boolean;
  };
  demographicRequirements: {
    residencyStatus?: ('RESIDENT' | 'NON_RESIDENT' | 'INTERNATIONAL')[];
    citizenship?: ('US_CITIZEN' | 'PERMANENT_RESIDENT' | 'ELIGIBLE_NON_CITIZEN')[];
    age?: { min?: number; max?: number };
    gender?: ('MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY')[];
    ethnicity?: string[];
    firstGeneration?: boolean;
  };
  miscellaneousRequirements: {
    communityService?: boolean;
    leadership?: boolean;
    athletics?: boolean;
    talents?: string[];
    disabilities?: boolean;
    veteran?: boolean;
    military?: boolean;
    customCriteria?: { field: string; operator: string; value: any }[];
  };
}

interface AwardDetails {
  awardType: 'FIXED_AMOUNT' | 'PERCENTAGE_TUITION' | 'FULL_TUITION' | 'COST_OF_ATTENDANCE' | 'VARIABLE';
  fixedAmount?: number;
  percentageTuition?: number;
  minimumAward?: number;
  maximumAward?: number;
  totalFunding: number;
  numberOfAwards: number;
  awardDuration: 'SEMESTER' | 'ACADEMIC_YEAR' | 'MULTI_YEAR' | 'ONE_TIME';
  renewalCriteria?: RenewalCriteria;
  distributionMethod: 'EQUAL' | 'RANKED' | 'NEED_BASED' | 'PROPORTIONAL';
}

interface RenewalCriteria {
  minimumGPA: number;
  minimumCredits: number;
  continuousEnrollment: boolean;
  satisfactoryProgress: boolean;
  communityService?: boolean;
  additionalRequirements?: string[];
}

interface ApplicationPeriod {
  startDate: Date;
  endDate: Date;
  priority?: {
    priorityDeadline: Date;
    priorityBenefits: string[];
  };
  earlyAction?: {
    earlyDeadline: Date;
    earlyNotification: Date;
  };
  rollingAdmissions: boolean;
  applicationLimit?: number;
}

interface DisbursementSchedule {
  disbursementType: 'LUMP_SUM' | 'INSTALLMENTS' | 'MONTHLY' | 'SEMESTER' | 'QUARTERLY';
  installments?: DisbursementInstallment[];
  conditions: DisbursementCondition[];
  holdPeriod?: number; // days
  minimumEnrollmentForDisbursement?: number; // credit hours
}

interface DisbursementInstallment {
  sequence: number;
  percentage: number;
  scheduledDate?: Date;
  description: string;
  conditions?: string[];
}

interface DisbursementCondition {
  type: 'ENROLLMENT_VERIFICATION' | 'ACADEMIC_PROGRESS' | 'DOCUMENT_SUBMISSION' | 'INTERVIEW_COMPLETION' | 'CUSTOM';
  description: string;
  isRequired: boolean;
  dueDate?: Date;
}

interface AidRequirement {
  id: string;
  type: 'ACADEMIC' | 'FINANCIAL' | 'BEHAVIORAL' | 'SERVICE' | 'MAINTENANCE';
  description: string;
  frequency: 'ONE_TIME' | 'SEMESTER' | 'ANNUAL' | 'CONTINUOUS';
  dueDate?: Date;
  verificationMethod: string;
  consequences: string[];
}

interface DocumentRequirement {
  id: string;
  documentType: 'FAFSA' | 'TAX_RETURN' | 'TRANSCRIPT' | 'ESSAY' | 'LETTER_OF_RECOMMENDATION' | 'VERIFICATION_WORKSHEET' | 'CUSTOM';
  documentName: string;
  description: string;
  isRequired: boolean;
  dueDate?: Date;
  formatRequirements?: string[];
  maxFileSize?: number; // MB
  acceptedFormats?: string[];
}

interface AidRestriction {
  type: 'ACADEMIC' | 'FINANCIAL' | 'BEHAVIORAL' | 'GEOGRAPHIC' | 'TEMPORAL' | 'USAGE';
  description: string;
  details: Record<string, any>;
}

interface ProgramStatistics {
  totalApplicants: number;
  totalRecipients: number;
  totalAwarded: number;
  averageAward: number;
  acceptanceRate: number;
  renewalRate: number;
  completionRate: number;
  demographicBreakdown: Record<string, number>;
}

interface AidApplication {
  id: string;
  studentId: string;
  programId: string;
  academicYear: string;
  submissionDate: Date;
  status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'ADDITIONAL_INFO_REQUIRED' | 'COMMITTEE_REVIEW' | 'APPROVED' | 'DENIED' | 'WAITLISTED' | 'WITHDRAWN';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  applicationData: ApplicationData;
  documents: ApplicationDocument[];
  reviewHistory: ReviewRecord[];
  decision?: ApplicationDecision;
  appeal?: AppealRecord;
  notes: ApplicationNote[];
  createdAt: Date;
  updatedAt: Date;
  submittedAt?: Date;
  reviewedAt?: Date;
  decidedAt?: Date;
}

interface ApplicationData {
  personalInfo: {
    firstName: string;
    lastName: string;
    middleName?: string;
    dateOfBirth: Date;
    ssn?: string;
    email: string;
    phone: string;
    address: Address;
    emergencyContact: EmergencyContact;
  };
  academicInfo: {
    currentGPA: number;
    cumulativeGPA: number;
    creditsCompleted: number;
    expectedGraduation: Date;
    major: string;
    minor?: string;
    academicLevel: string;
    enrollmentStatus: string;
    previousEducation?: PreviousEducation[];
  };
  financialInfo: {
    efc?: number;
    familyIncome?: number;
    studentIncome?: number;
    assets?: number;
    dependents?: number;
    householdSize?: number;
    fafsaCompleted: boolean;
    fafsaId?: string;
    specialCircumstances?: string;
  };
  essayResponses?: EssayResponse[];
  activities?: Activity[];
  workExperience?: WorkExperience[];
  volunteerService?: VolunteerService[];
  customFields?: Record<string, any>;
}

interface Address {
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email?: string;
}

interface PreviousEducation {
  institutionName: string;
  degree?: string;
  gpa?: number;
  graduationDate?: Date;
  transferCredits?: number;
}

interface EssayResponse {
  questionId: string;
  question: string;
  response: string;
  wordCount: number;
  characterCount: number;
}

interface Activity {
  name: string;
  type: 'ACADEMIC' | 'ATHLETIC' | 'ARTISTIC' | 'SERVICE' | 'LEADERSHIP' | 'PROFESSIONAL' | 'OTHER';
  description: string;
  role?: string;
  duration: string;
  hoursPerWeek?: number;
  achievements?: string[];
}

interface WorkExperience {
  employer: string;
  position: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  hoursPerWeek: number;
  isCurrentJob: boolean;
  supervisor?: string;
  supervisorContact?: string;
}

interface VolunteerService {
  organization: string;
  role: string;
  description: string;
  startDate: Date;
  endDate?: Date;
  totalHours: number;
  supervisor?: string;
  impact?: string;
}

interface ApplicationDocument {
  id: string;
  documentRequirementId: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  uploadDate: Date;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'NEEDS_REVISION';
  filePath: string;
  checksum?: string;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
}

interface ReviewRecord {
  id: string;
  reviewerId: string;
  reviewerName: string;
  reviewDate: Date;
  stage: 'INITIAL_REVIEW' | 'DOCUMENT_VERIFICATION' | 'ELIGIBILITY_CHECK' | 'COMMITTEE_REVIEW' | 'FINAL_REVIEW';
  status: 'APPROVED' | 'DENIED' | 'NEEDS_MORE_INFO' | 'DEFERRED';
  score?: number;
  maxScore?: number;
  comments: string;
  recommendation: 'STRONG_APPROVE' | 'APPROVE' | 'NEUTRAL' | 'DENY' | 'STRONG_DENY';
  criteriaScores?: { criterion: string; score: number; maxScore: number; weight: number }[];
  nextSteps?: string[];
}

interface ApplicationDecision {
  decision: 'APPROVED' | 'DENIED' | 'WAITLISTED' | 'CONDITIONAL_APPROVAL';
  awardAmount?: number;
  conditions?: string[];
  reason?: string;
  appealable: boolean;
  appealDeadline?: Date;
  effectiveDate?: Date;
  expirationDate?: Date;
  renewalEligible?: boolean;
  disbursementSchedule?: DisbursementInstallment[];
  notificationSent: boolean;
  notificationDate?: Date;
  acceptanceRequired: boolean;
  acceptanceDeadline?: Date;
}

interface AppealRecord {
  id: string;
  submitDate: Date;
  reason: string;
  documentation?: string[];
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'DENIED';
  reviewDate?: Date;
  reviewerId?: string;
  reviewComments?: string;
  newDecision?: ApplicationDecision;
}

interface ApplicationNote {
  id: string;
  authorId: string;
  authorName: string;
  note: string;
  isPrivate: boolean;
  timestamp: Date;
  category?: 'GENERAL' | 'REVIEW' | 'FOLLOW_UP' | 'CONCERN' | 'COMMUNICATION';
}

interface AidAward {
  id: string;
  applicationId: string;
  studentId: string;
  programId: string;
  academicYear: string;
  awardAmount: number;
  disbursedAmount: number;
  remainingAmount: number;
  status: 'PENDING_ACCEPTANCE' | 'ACCEPTED' | 'DECLINED' | 'ACTIVE' | 'COMPLETED' | 'SUSPENDED' | 'CANCELLED';
  acceptanceDate?: Date;
  startDate: Date;
  endDate: Date;
  disbursements: AidDisbursement[];
  renewalInfo?: RenewalInfo;
  conditions: AwardCondition[];
  verification: VerificationRecord[];
  adjustments: AwardAdjustment[];
  createdAt: Date;
  updatedAt: Date;
}

interface AidDisbursement {
  id: string;
  sequence: number;
  scheduledAmount: number;
  actualAmount: number;
  scheduledDate: Date;
  disbursedDate?: Date;
  status: 'PENDING' | 'READY' | 'DISBURSED' | 'FAILED' | 'CANCELLED' | 'ON_HOLD';
  disbursementMethod: 'DIRECT_DEPOSIT' | 'CHECK' | 'CREDIT_TO_ACCOUNT' | 'THIRD_PARTY';
  reference?: string;
  conditions: DisbursementCondition[];
  holds: DisbursementHold[];
  notes?: string;
}

interface DisbursementHold {
  id: string;
  type: 'ENROLLMENT' | 'ACADEMIC_PROGRESS' | 'VERIFICATION' | 'ADMINISTRATIVE' | 'FINANCIAL' | 'OTHER';
  reason: string;
  placedDate: Date;
  placedBy: string;
  isResolved: boolean;
  resolvedDate?: Date;
  resolvedBy?: string;
  resolutionNotes?: string;
}

interface RenewalInfo {
  isEligible: boolean;
  renewalYear: number;
  maxRenewalYears: number;
  requiredGPA: number;
  requiredCredits: number;
  currentGPA?: number;
  currentCredits?: number;
  renewalStatus: 'PENDING' | 'APPROVED' | 'DENIED' | 'CONDITIONAL';
  renewalConditions?: string[];
  nextReviewDate?: Date;
}

interface AwardCondition {
  id: string;
  type: 'ENROLLMENT' | 'ACADEMIC' | 'FINANCIAL' | 'BEHAVIORAL' | 'SERVICE' | 'OTHER';
  description: string;
  dueDate?: Date;
  frequency: 'ONE_TIME' | 'SEMESTER' | 'ANNUAL' | 'ONGOING';
  status: 'PENDING' | 'MET' | 'NOT_MET' | 'WAIVED';
  verificationMethod: string;
  consequences: string[];
  lastVerified?: Date;
}

interface VerificationRecord {
  id: string;
  verificationType: 'ENROLLMENT' | 'INCOME' | 'CITIZENSHIP' | 'ACADEMIC_PROGRESS' | 'IDENTITY' | 'OTHER';
  description: string;
  status: 'PENDING' | 'VERIFIED' | 'FAILED' | 'WAIVED';
  verifiedDate?: Date;
  verifiedBy?: string;
  documentIds?: string[];
  notes?: string;
  expirationDate?: Date;
}

interface AwardAdjustment {
  id: string;
  type: 'INCREASE' | 'DECREASE' | 'CANCELLATION' | 'SUSPENSION' | 'REINSTATEMENT';
  reason: string;
  oldAmount: number;
  newAmount: number;
  effectiveDate: Date;
  authorizedBy: string;
  notes?: string;
  createdAt: Date;
}

interface WorkStudyPosition {
  id: string;
  title: string;
  department: string;
  supervisor: string;
  supervisorEmail: string;
  supervisorPhone: string;
  description: string;
  qualifications: string[];
  responsibilities: string[];
  location: string;
  schedule: WorkSchedule;
  compensation: PositionCompensation;
  capacity: number;
  currentOpenings: number;
  isActive: boolean;
  isOnCampus: boolean;
  skills: string[];
  benefits: string[];
  applicationDeadline?: Date;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface WorkSchedule {
  hoursPerWeek: number;
  maxHoursPerWeek: number;
  flexibleSchedule: boolean;
  daysOfWeek: ('MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY')[];
  timeSlots: TimeSlot[];
  breakPolicy?: string;
  holidayPolicy?: string;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
  days: string[];
  isRequired: boolean;
  isPreferred: boolean;
}

interface PositionCompensation {
  hourlyRate: number;
  rateType: 'FEDERAL_MINIMUM' | 'STATE_MINIMUM' | 'CUSTOM' | 'STIPEND';
  payFrequency: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
  overtimePolicy?: string;
  raisePotential?: {
    frequency: string;
    maxIncrease: number;
    criteria: string[];
  };
}

interface WorkStudyAssignment {
  id: string;
  studentId: string;
  positionId: string;
  awardId: string;
  startDate: Date;
  endDate: Date;
  status: 'PENDING' | 'ACTIVE' | 'COMPLETED' | 'TERMINATED' | 'SUSPENDED';
  totalEarnings: number;
  hoursWorked: number;
  remainingEarnings: number;
  performance: PerformanceRecord[];
  timesheets: Timesheet[];
  evaluations: PerformanceEvaluation[];
  terminationReason?: string;
  terminationDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface PerformanceRecord {
  date: Date;
  rating: number; // 1-5 scale
  supervisor: string;
  comments?: string;
  improvementAreas?: string[];
  strengths?: string[];
}

interface Timesheet {
  id: string;
  weekEnding: Date;
  hoursWorked: number;
  hourlyRate: number;
  totalEarnings: number;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'PAID';
  submittedDate?: Date;
  approvedDate?: Date;
  approvedBy?: string;
  rejectionReason?: string;
  dailyEntries: DailyTimeEntry[];
}

interface DailyTimeEntry {
  date: Date;
  startTime: string;
  endTime: string;
  breakTime?: number;
  hoursWorked: number;
  description?: string;
  location?: string;
}

interface PerformanceEvaluation {
  id: string;
  evaluationDate: Date;
  evaluator: string;
  overallRating: number;
  criteria: EvaluationCriteria[];
  strengths: string[];
  improvementAreas: string[];
  goals: string[];
  recommendedActions: string[];
  nextEvaluationDate?: Date;
  studentSignature?: boolean;
  supervisorSignature?: boolean;
}

interface EvaluationCriteria {
  criterion: string;
  rating: number;
  weight: number;
  comments?: string;
}

@Injectable()
export class FinancialAidService {
  constructor(private readonly prisma: PrismaService) {}

  // Financial Aid Program Management
  async createAidProgram(program: Partial<FinancialAidProgram>): Promise<FinancialAidProgram> {
    try {
      this.validateAidProgram(program);

      const aidProgram: FinancialAidProgram = {
        id: `program_${Date.now()}`,
        name: program.name,
        description: program.description,
        type: program.type,
        fundingSource: program.fundingSource,
        isActive: program.isActive ?? true,
        applicationRequired: program.applicationRequired ?? true,
        isNeedBased: program.isNeedBased ?? false,
        isMeritBased: program.isMeritBased ?? false,
        isRenewable: program.isRenewable ?? false,
        eligibilityCriteria: program.eligibilityCriteria || this.getDefaultEligibilityCriteria(),
        awardDetails: program.awardDetails || this.getDefaultAwardDetails(),
        applicationPeriod: program.applicationPeriod || this.getDefaultApplicationPeriod(),
        disbursementSchedule: program.disbursementSchedule || this.getDefaultDisbursementSchedule(),
        requirements: program.requirements || [],
        documentRequirements: program.documentRequirements || [],
        restrictions: program.restrictions || [],
        statistics: {
          totalApplicants: 0,
          totalRecipients: 0,
          totalAwarded: 0,
          averageAward: 0,
          acceptanceRate: 0,
          renewalRate: 0,
          completionRate: 0,
          demographicBreakdown: {}
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return aidProgram;
    } catch (error) {
      throw new BadRequestException(`Failed to create aid program: ${error.message}`);
    }
  }

  // Aid Application Processing
  async submitAidApplication(
    studentId: string,
    programId: string,
    applicationData: Partial<ApplicationData>
  ): Promise<AidApplication> {
    try {
      const program = await this.getAidProgram(programId);
      
      if (!program.isActive) {
        throw new BadRequestException('Aid program is not active');
      }

      // Check application period
      const now = new Date();
      if (now < program.applicationPeriod.startDate || now > program.applicationPeriod.endDate) {
        throw new BadRequestException('Application period is not active');
      }

      // Check for existing application
      const existingApplication = await this.getStudentApplicationForProgram(studentId, programId);
      if (existingApplication) {
        throw new ConflictException('Student already has an application for this program');
      }

      const application: AidApplication = {
        id: `app_${Date.now()}`,
        studentId,
        programId,
        academicYear: this.getCurrentAcademicYear(),
        submissionDate: new Date(),
        status: 'SUBMITTED',
        priority: 'NORMAL',
        applicationData: this.completeApplicationData(applicationData),
        documents: [],
        reviewHistory: [],
        notes: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        submittedAt: new Date()
      };

      // Create initial review record
      application.reviewHistory.push({
        id: `review_${Date.now()}`,
        reviewerId: 'system',
        reviewerName: 'System',
        reviewDate: new Date(),
        stage: 'INITIAL_REVIEW',
        status: 'APPROVED',
        comments: 'Application submitted successfully',
        recommendation: 'APPROVE'
      });

      // Schedule automatic eligibility check
      await this.scheduleEligibilityCheck(application.id);

      return application;
    } catch (error) {
      throw new BadRequestException(`Failed to submit application: ${error.message}`);
    }
  }

  // Application Review and Decision
  async reviewApplication(
    applicationId: string,
    reviewerId: string,
    reviewData: {
      stage: string;
      status: string;
      score?: number;
      maxScore?: number;
      comments: string;
      recommendation: string;
      criteriaScores?: any[];
      nextSteps?: string[];
    }
  ): Promise<ReviewRecord> {
    try {
      const application = await this.getAidApplication(applicationId);
      
      const review: ReviewRecord = {
        id: `review_${Date.now()}`,
        reviewerId,
        reviewerName: await this.getReviewerName(reviewerId),
        reviewDate: new Date(),
        stage: reviewData.stage as any,
        status: reviewData.status as any,
        score: reviewData.score,
        maxScore: reviewData.maxScore,
        comments: reviewData.comments,
        recommendation: reviewData.recommendation as any,
        criteriaScores: reviewData.criteriaScores,
        nextSteps: reviewData.nextSteps
      };

      application.reviewHistory.push(review);
      application.updatedAt = new Date();
      application.reviewedAt = new Date();

      // Update application status based on review
      await this.updateApplicationStatusFromReview(application, review);

      return review;
    } catch (error) {
      throw new BadRequestException(`Failed to review application: ${error.message}`);
    }
  }

  // Award Creation and Management
  async createAidAward(
    applicationId: string,
    awardData: {
      awardAmount: number;
      conditions?: string[];
      startDate: Date;
      endDate: Date;
      disbursementSchedule?: DisbursementInstallment[];
    }
  ): Promise<AidAward> {
    try {
      const application = await this.getAidApplication(applicationId);
      
      if (application.status !== 'APPROVED') {
        throw new BadRequestException('Application must be approved before creating award');
      }

      const award: AidAward = {
        id: `award_${Date.now()}`,
        applicationId,
        studentId: application.studentId,
        programId: application.programId,
        academicYear: application.academicYear,
        awardAmount: awardData.awardAmount,
        disbursedAmount: 0,
        remainingAmount: awardData.awardAmount,
        status: 'PENDING_ACCEPTANCE',
        startDate: awardData.startDate,
        endDate: awardData.endDate,
        disbursements: this.createDisbursementSchedule(awardData.awardAmount, awardData.disbursementSchedule),
        conditions: this.createAwardConditions(awardData.conditions),
        verification: [],
        adjustments: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Set renewal info if program is renewable
      const program = await this.getAidProgram(application.programId);
      if (program.isRenewable && program.awardDetails.renewalCriteria) {
        award.renewalInfo = {
          isEligible: true,
          renewalYear: 1,
          maxRenewalYears: this.getMaxRenewalYears(program),
          requiredGPA: program.awardDetails.renewalCriteria.minimumGPA,
          requiredCredits: program.awardDetails.renewalCriteria.minimumCredits,
          renewalStatus: 'PENDING'
        };
      }

      // Send award notification
      await this.sendAwardNotification(award);

      return award;
    } catch (error) {
      throw new BadRequestException(`Failed to create award: ${error.message}`);
    }
  }

  // Disbursement Processing
  async processDisbursement(disbursementId: string): Promise<void> {
    try {
      const award = await this.getAwardByDisbursementId(disbursementId);
      const disbursement = award.disbursements.find(d => d.id === disbursementId);
      
      if (!disbursement) {
        throw new NotFoundException('Disbursement not found');
      }

      if (disbursement.status !== 'READY') {
        throw new BadRequestException('Disbursement is not ready for processing');
      }

      // Check for holds
      const activeHolds = disbursement.holds.filter(h => !h.isResolved);
      if (activeHolds.length > 0) {
        throw new BadRequestException('Disbursement has active holds');
      }

      // Verify conditions
      const unmetConditions = disbursement.conditions.filter(c => !this.isConditionMet(c));
      if (unmetConditions.length > 0) {
        throw new BadRequestException('Disbursement conditions not met');
      }

      // Process disbursement through financial system
      const disbursementResult = await this.processFinancialDisbursement(award, disbursement);

      // Update disbursement status
      disbursement.status = 'DISBURSED';
      disbursement.disbursedDate = new Date();
      disbursement.actualAmount = disbursementResult.amount;
      disbursement.reference = disbursementResult.reference;

      // Update award totals
      award.disbursedAmount += disbursement.actualAmount;
      award.remainingAmount -= disbursement.actualAmount;
      award.updatedAt = new Date();

      // Send disbursement notification
      await this.sendDisbursementNotification(award, disbursement);
    } catch (error) {
      throw new BadRequestException(`Failed to process disbursement: ${error.message}`);
    }
  }

  // Work-Study Management
  async createWorkStudyPosition(position: Partial<WorkStudyPosition>): Promise<WorkStudyPosition> {
    try {
      this.validateWorkStudyPosition(position);

      const workStudyPosition: WorkStudyPosition = {
        id: `position_${Date.now()}`,
        title: position.title,
        department: position.department,
        supervisor: position.supervisor,
        supervisorEmail: position.supervisorEmail,
        supervisorPhone: position.supervisorPhone,
        description: position.description,
        qualifications: position.qualifications || [],
        responsibilities: position.responsibilities || [],
        location: position.location,
        schedule: position.schedule || this.getDefaultWorkSchedule(),
        compensation: position.compensation || this.getDefaultCompensation(),
        capacity: position.capacity || 1,
        currentOpenings: position.capacity || 1,
        isActive: position.isActive ?? true,
        isOnCampus: position.isOnCampus ?? true,
        skills: position.skills || [],
        benefits: position.benefits || [],
        applicationDeadline: position.applicationDeadline,
        startDate: position.startDate || new Date(),
        endDate: position.endDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return workStudyPosition;
    } catch (error) {
      throw new BadRequestException(`Failed to create work-study position: ${error.message}`);
    }
  }

  // Work-Study Assignment
  async assignStudentToPosition(
    studentId: string,
    positionId: string,
    awardId: string
  ): Promise<WorkStudyAssignment> {
    try {
      const position = await this.getWorkStudyPosition(positionId);
      const award = await this.getAidAward(awardId);

      if (position.currentOpenings <= 0) {
        throw new BadRequestException('No openings available for this position');
      }

      if (award.status !== 'ACTIVE') {
        throw new BadRequestException('Aid award must be active for work-study assignment');
      }

      const assignment: WorkStudyAssignment = {
        id: `assignment_${Date.now()}`,
        studentId,
        positionId,
        awardId,
        startDate: position.startDate,
        endDate: position.endDate,
        status: 'PENDING',
        totalEarnings: 0,
        hoursWorked: 0,
        remainingEarnings: award.remainingAmount,
        performance: [],
        timesheets: [],
        evaluations: [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Update position openings
      position.currentOpenings--;

      // Send assignment notification
      await this.sendWorkStudyAssignmentNotification(assignment);

      return assignment;
    } catch (error) {
      throw new BadRequestException(`Failed to assign student to position: ${error.message}`);
    }
  }

  // Timesheet Processing
  async submitTimesheet(
    assignmentId: string,
    timesheetData: {
      weekEnding: Date;
      dailyEntries: DailyTimeEntry[];
    }
  ): Promise<Timesheet> {
    try {
      const assignment = await this.getWorkStudyAssignment(assignmentId);
      
      if (assignment.status !== 'ACTIVE') {
        throw new BadRequestException('Assignment must be active to submit timesheets');
      }

      const totalHours = timesheetData.dailyEntries.reduce((sum, entry) => sum + entry.hoursWorked, 0);
      const position = await this.getWorkStudyPosition(assignment.positionId);
      const totalEarnings = totalHours * position.compensation.hourlyRate;

      const timesheet: Timesheet = {
        id: `timesheet_${Date.now()}`,
        weekEnding: timesheetData.weekEnding,
        hoursWorked: totalHours,
        hourlyRate: position.compensation.hourlyRate,
        totalEarnings,
        status: 'SUBMITTED',
        submittedDate: new Date(),
        dailyEntries: timesheetData.dailyEntries
      };

      assignment.timesheets.push(timesheet);
      assignment.updatedAt = new Date();

      // Send timesheet notification to supervisor
      await this.sendTimesheetNotification(assignment, timesheet);

      return timesheet;
    } catch (error) {
      throw new BadRequestException(`Failed to submit timesheet: ${error.message}`);
    }
  }

  // Financial Aid Analytics
  async getAidAnalytics(filters: {
    academicYear?: string;
    programType?: string;
    fundingSource?: string;
    startDate?: Date;
    endDate?: Date;
  } = {}): Promise<{
    overview: {
      totalPrograms: number;
      totalApplications: number;
      totalAwards: number;
      totalDisbursed: number;
      averageAward: number;
      acceptanceRate: number;
    };
    programBreakdown: {
      programName: string;
      applications: number;
      awards: number;
      totalAwarded: number;
      acceptanceRate: number;
    }[];
    demographicAnalysis: {
      byEthnicity: Record<string, number>;
      byGender: Record<string, number>;
      byResidency: Record<string, number>;
      byAcademicLevel: Record<string, number>;
    };
    trends: {
      date: Date;
      applications: number;
      awards: number;
      disbursements: number;
    }[];
    needAnalysis: {
      averageEFC: number;
      needBasedAwards: number;
      meritBasedAwards: number;
      averageNeed: number;
      needMetPercentage: number;
    };
  }> {
    try {
      // Mock analytics data
      return {
        overview: {
          totalPrograms: 45,
          totalApplications: 8500,
          totalAwards: 3200,
          totalDisbursed: 12500000,
          averageAward: 3906.25,
          acceptanceRate: 37.6
        },
        programBreakdown: [
          {
            programName: 'Academic Excellence Scholarship',
            applications: 1500,
            awards: 150,
            totalAwarded: 1500000,
            acceptanceRate: 10.0
          },
          {
            programName: 'Need-Based Grant',
            applications: 3000,
            awards: 1800,
            totalAwarded: 5400000,
            acceptanceRate: 60.0
          }
        ],
        demographicAnalysis: {
          byEthnicity: {
            'White': 45,
            'Hispanic/Latino': 25,
            'African American': 15,
            'Asian': 10,
            'Other': 5
          },
          byGender: {
            'Female': 58,
            'Male': 40,
            'Other': 2
          },
          byResidency: {
            'In-State': 70,
            'Out-of-State': 25,
            'International': 5
          },
          byAcademicLevel: {
            'Freshman': 30,
            'Sophomore': 25,
            'Junior': 20,
            'Senior': 15,
            'Graduate': 10
          }
        },
        trends: [
          {
            date: new Date('2025-01-01'),
            applications: 850,
            awards: 320,
            disbursements: 1250000
          },
          {
            date: new Date('2025-02-01'),
            applications: 920,
            awards: 280,
            disbursements: 1100000
          }
        ],
        needAnalysis: {
          averageEFC: 8500,
          needBasedAwards: 2100,
          meritBasedAwards: 1100,
          averageNeed: 15000,
          needMetPercentage: 78.5
        }
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get analytics: ${error.message}`);
    }
  }

  // Private helper methods
  private validateAidProgram(program: Partial<FinancialAidProgram>): void {
    if (!program.name || program.name.trim().length === 0) {
      throw new BadRequestException('Program name is required');
    }

    if (!program.type) {
      throw new BadRequestException('Program type is required');
    }

    if (!program.fundingSource) {
      throw new BadRequestException('Funding source is required');
    }

    if (!program.description || program.description.trim().length === 0) {
      throw new BadRequestException('Program description is required');
    }
  }

  private validateWorkStudyPosition(position: Partial<WorkStudyPosition>): void {
    if (!position.title || position.title.trim().length === 0) {
      throw new BadRequestException('Position title is required');
    }

    if (!position.department || position.department.trim().length === 0) {
      throw new BadRequestException('Department is required');
    }

    if (!position.supervisor || position.supervisor.trim().length === 0) {
      throw new BadRequestException('Supervisor is required');
    }

    if (!position.supervisorEmail || !this.isValidEmail(position.supervisorEmail)) {
      throw new BadRequestException('Valid supervisor email is required');
    }
  }

  private getDefaultEligibilityCriteria(): EligibilityCriteria {
    return {
      academicRequirements: {
        minimumGPA: 2.0,
        minimumCredits: 12,
        enrollmentStatus: ['FULL_TIME']
      },
      financialRequirements: {
        fafsaRequired: true
      },
      demographicRequirements: {
        citizenship: ['US_CITIZEN', 'PERMANENT_RESIDENT']
      },
      miscellaneousRequirements: {}
    };
  }

  private getDefaultAwardDetails(): AwardDetails {
    return {
      awardType: 'FIXED_AMOUNT',
      fixedAmount: 1000,
      totalFunding: 100000,
      numberOfAwards: 100,
      awardDuration: 'ACADEMIC_YEAR',
      distributionMethod: 'RANKED'
    };
  }

  private getDefaultApplicationPeriod(): ApplicationPeriod {
    const now = new Date();
    return {
      startDate: now,
      endDate: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
      rollingAdmissions: false
    };
  }

  private getDefaultDisbursementSchedule(): DisbursementSchedule {
    return {
      disbursementType: 'SEMESTER',
      installments: [
        {
          sequence: 1,
          percentage: 50,
          description: 'Fall Semester'
        },
        {
          sequence: 2,
          percentage: 50,
          description: 'Spring Semester'
        }
      ],
      conditions: []
    };
  }

  private getDefaultWorkSchedule(): WorkSchedule {
    return {
      hoursPerWeek: 10,
      maxHoursPerWeek: 20,
      flexibleSchedule: true,
      daysOfWeek: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
      timeSlots: []
    };
  }

  private getDefaultCompensation(): PositionCompensation {
    return {
      hourlyRate: 15.00,
      rateType: 'CUSTOM',
      payFrequency: 'BIWEEKLY'
    };
  }

  private getCurrentAcademicYear(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    
    // Academic year typically starts in August/September
    if (month >= 7) {
      return `${year}-${year + 1}`;
    } else {
      return `${year - 1}-${year}`;
    }
  }

  private completeApplicationData(data: Partial<ApplicationData>): ApplicationData {
    // This would merge provided data with defaults and validate
    return data as ApplicationData;
  }

  private async getAidProgram(id: string): Promise<FinancialAidProgram> {
    // Mock implementation
    return {
      id,
      name: 'Academic Excellence Scholarship',
      description: 'Merit-based scholarship for high-achieving students',
      type: 'SCHOLARSHIP',
      fundingSource: 'INSTITUTIONAL',
      isActive: true,
      applicationRequired: true,
      isNeedBased: false,
      isMeritBased: true,
      isRenewable: true,
      eligibilityCriteria: this.getDefaultEligibilityCriteria(),
      awardDetails: this.getDefaultAwardDetails(),
      applicationPeriod: this.getDefaultApplicationPeriod(),
      disbursementSchedule: this.getDefaultDisbursementSchedule(),
      requirements: [],
      documentRequirements: [],
      restrictions: [],
      statistics: {
        totalApplicants: 1500,
        totalRecipients: 150,
        totalAwarded: 1500000,
        averageAward: 10000,
        acceptanceRate: 10.0,
        renewalRate: 85.0,
        completionRate: 92.0,
        demographicBreakdown: {}
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async getStudentApplicationForProgram(studentId: string, programId: string): Promise<AidApplication | null> {
    // Mock implementation - would check database for existing application
    return null;
  }

  private async scheduleEligibilityCheck(applicationId: string): Promise<void> {
    // Implementation would schedule background job for eligibility verification
    console.log(`Scheduling eligibility check for application ${applicationId}`);
  }

  private async getAidApplication(id: string): Promise<AidApplication> {
    // Mock implementation
    return {
      id,
      studentId: 'student_123',
      programId: 'program_123',
      academicYear: '2024-2025',
      submissionDate: new Date(),
      status: 'UNDER_REVIEW',
      priority: 'NORMAL',
      applicationData: {} as ApplicationData,
      documents: [],
      reviewHistory: [],
      notes: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      submittedAt: new Date()
    };
  }

  private async getReviewerName(reviewerId: string): Promise<string> {
    // Mock implementation
    return 'John Reviewer';
  }

  private async updateApplicationStatusFromReview(application: AidApplication, review: ReviewRecord): Promise<void> {
    // Logic to update application status based on review outcome
    if (review.recommendation === 'STRONG_APPROVE' || review.recommendation === 'APPROVE') {
      if (review.stage === 'FINAL_REVIEW') {
        application.status = 'APPROVED';
        application.decidedAt = new Date();
      }
    } else if (review.recommendation === 'STRONG_DENY' || review.recommendation === 'DENY') {
      application.status = 'DENIED';
      application.decidedAt = new Date();
    }
  }

  private createDisbursementSchedule(
    totalAmount: number,
    schedule?: DisbursementInstallment[]
  ): AidDisbursement[] {
    if (!schedule) {
      // Default to semester schedule
      return [
        {
          id: `disbursement_${Date.now()}_1`,
          sequence: 1,
          scheduledAmount: totalAmount / 2,
          actualAmount: 0,
          scheduledDate: new Date(),
          status: 'PENDING',
          disbursementMethod: 'CREDIT_TO_ACCOUNT',
          conditions: [],
          holds: []
        },
        {
          id: `disbursement_${Date.now()}_2`,
          sequence: 2,
          scheduledAmount: totalAmount / 2,
          actualAmount: 0,
          scheduledDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
          status: 'PENDING',
          disbursementMethod: 'CREDIT_TO_ACCOUNT',
          conditions: [],
          holds: []
        }
      ];
    }

    return schedule.map((installment, index) => ({
      id: `disbursement_${Date.now()}_${index + 1}`,
      sequence: installment.sequence,
      scheduledAmount: totalAmount * (installment.percentage / 100),
      actualAmount: 0,
      scheduledDate: installment.scheduledDate || new Date(),
      status: 'PENDING' as const,
      disbursementMethod: 'CREDIT_TO_ACCOUNT' as const,
      conditions: [],
      holds: []
    }));
  }

  private createAwardConditions(conditions?: string[]): AwardCondition[] {
    if (!conditions || conditions.length === 0) {
      return [];
    }

    return conditions.map((condition, index) => ({
      id: `condition_${Date.now()}_${index}`,
      type: 'OTHER',
      description: condition,
      frequency: 'ONE_TIME',
      status: 'PENDING',
      verificationMethod: 'MANUAL',
      consequences: ['Award may be suspended or cancelled']
    }));
  }

  private getMaxRenewalYears(program: FinancialAidProgram): number {
    // Default renewal years based on program type
    const renewalYearsByType = {
      'SCHOLARSHIP': 4,
      'GRANT': 2,
      'FELLOWSHIP': 2,
      'ASSISTANTSHIP': 1
    };

    return renewalYearsByType[program.type] || 1;
  }

  private async sendAwardNotification(award: AidAward): Promise<void> {
    // Implementation would send email/portal notification
    console.log(`Sending award notification for award ${award.id}`);
  }

  private async getAidAward(id: string): Promise<AidAward> {
    // Mock implementation
    return {
      id,
      applicationId: 'app_123',
      studentId: 'student_123',
      programId: 'program_123',
      academicYear: '2024-2025',
      awardAmount: 5000,
      disbursedAmount: 0,
      remainingAmount: 5000,
      status: 'ACTIVE',
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      disbursements: [],
      conditions: [],
      verification: [],
      adjustments: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async getAwardByDisbursementId(disbursementId: string): Promise<AidAward> {
    // Mock implementation
    return await this.getAidAward('award_123');
  }

  private isConditionMet(condition: DisbursementCondition): boolean {
    // Mock implementation
    return true;
  }

  private async processFinancialDisbursement(
    award: AidAward,
    disbursement: AidDisbursement
  ): Promise<{ amount: number; reference: string }> {
    // Mock implementation
    return {
      amount: disbursement.scheduledAmount,
      reference: `REF_${Date.now()}`
    };
  }

  private async sendDisbursementNotification(award: AidAward, disbursement: AidDisbursement): Promise<void> {
    console.log(`Sending disbursement notification for ${disbursement.id}`);
  }

  private async getWorkStudyPosition(id: string): Promise<WorkStudyPosition> {
    // Mock implementation
    return {
      id,
      title: 'Library Assistant',
      department: 'Library Services',
      supervisor: 'Jane Smith',
      supervisorEmail: 'jane.smith@university.edu',
      supervisorPhone: '(555) 123-4567',
      description: 'Assist with library operations and student services',
      qualifications: ['Good communication skills', 'Reliable'],
      responsibilities: ['Shelve books', 'Assist students', 'Data entry'],
      location: 'Main Library',
      schedule: this.getDefaultWorkSchedule(),
      compensation: this.getDefaultCompensation(),
      capacity: 3,
      currentOpenings: 1,
      isActive: true,
      isOnCampus: true,
      skills: ['Customer service', 'Computer skills'],
      benefits: ['Flexible schedule', 'Skills development'],
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async sendWorkStudyAssignmentNotification(assignment: WorkStudyAssignment): Promise<void> {
    console.log(`Sending work-study assignment notification for ${assignment.id}`);
  }

  private async getWorkStudyAssignment(id: string): Promise<WorkStudyAssignment> {
    // Mock implementation
    return {
      id,
      studentId: 'student_123',
      positionId: 'position_123',
      awardId: 'award_123',
      startDate: new Date(),
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
      totalEarnings: 0,
      hoursWorked: 0,
      remainingEarnings: 2000,
      performance: [],
      timesheets: [],
      evaluations: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async sendTimesheetNotification(assignment: WorkStudyAssignment, timesheet: Timesheet): Promise<void> {
    console.log(`Sending timesheet notification for ${timesheet.id}`);
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}