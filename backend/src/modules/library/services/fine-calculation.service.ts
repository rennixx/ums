import { Injectable, BadRequestException, NotFoundException, ConflictException, Logger } from '@nestjs/common';

// Enums
export enum FineType {
  OVERDUE = 'overdue',
  LOST_ITEM = 'lost_item',
  DAMAGED_ITEM = 'damaged_item',
  PROCESSING_FEE = 'processing_fee',
  REPLACEMENT_COST = 'replacement_cost',
  LATE_RETURN = 'late_return',
  NO_SHOW = 'no_show',
  EQUIPMENT_DAMAGE = 'equipment_damage',
  INTERLIBRARY_LOAN = 'interlibrary_loan',
  PRINTING = 'printing',
  PHOTOCOPYING = 'photocopying',
  ADMINISTRATIVE = 'administrative'
}

export enum FineStatus {
  ACTIVE = 'active',
  PAID = 'paid',
  WAIVED = 'waived',
  DISPUTED = 'disputed',
  CANCELLED = 'cancelled',
  PARTIALLY_PAID = 'partially_paid',
  FORGIVEN = 'forgiven',
  TRANSFERRED = 'transferred',
  REFUNDED = 'refunded'
}

export enum PaymentMethod {
  CASH = 'cash',
  CREDIT_CARD = 'credit_card',
  DEBIT_CARD = 'debit_card',
  CHECK = 'check',
  MONEY_ORDER = 'money_order',
  ONLINE_PAYMENT = 'online_payment',
  BANK_TRANSFER = 'bank_transfer',
  STUDENT_ACCOUNT = 'student_account',
  PAYPAL = 'paypal',
  VENMO = 'venmo',
  APPLE_PAY = 'apple_pay',
  GOOGLE_PAY = 'google_pay'
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
  DISPUTED = 'disputed',
  AUTHORIZED = 'authorized',
  CAPTURED = 'captured'
}

export enum WaiverReason {
  STAFF_ERROR = 'staff_error',
  SYSTEM_ERROR = 'system_error',
  PATRON_APPEAL = 'patron_appeal',
  FIRST_OFFENSE = 'first_offense',
  HARDSHIP = 'hardship',
  GOOD_STANDING = 'good_standing',
  LIBRARY_CLOSURE = 'library_closure',
  TECHNICAL_ISSUES = 'technical_issues',
  SPECIAL_CIRCUMSTANCES = 'special_circumstances',
  ADMINISTRATIVE_DECISION = 'administrative_decision'
}

export enum DisputeStatus {
  SUBMITTED = 'submitted',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  DENIED = 'denied',
  ESCALATED = 'escalated',
  RESOLVED = 'resolved',
  WITHDRAWN = 'withdrawn'
}

export enum FeeStructureType {
  FLAT_RATE = 'flat_rate',
  DAILY_RATE = 'daily_rate',
  GRADUATED = 'graduated',
  PERCENTAGE = 'percentage',
  REPLACEMENT_PLUS_FEE = 'replacement_plus_fee',
  TIERED = 'tiered'
}

// Interfaces
interface Fine {
  id: string;
  patronId: string;
  itemId?: string;
  transactionId?: string;
  type: FineType;
  status: FineStatus;
  amount: number;
  originalAmount: number;
  currency: string;
  description: string;
  reason: string;
  dateAssessed: Date;
  dateDue: Date;
  datePaid?: Date;
  paymentMethod?: PaymentMethod;
  paymentReference?: string;
  assessedBy: string;
  modifiedBy?: string;
  lastModified?: Date;
  gracePeriodDays: number;
  maxAmount?: number;
  isRecurring: boolean;
  parentFineId?: string;
  childFineIds: string[];
  relatedItems: RelatedItem[];
  waiverInformation?: WaiverInformation;
  disputeInformation?: DisputeInformation;
  paymentHistory: PaymentRecord[];
  adjustmentHistory: FineAdjustment[];
  notifications: FineNotification[];
  tags: string[];
  notes: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

interface RelatedItem {
  itemId: string;
  title: string;
  barcode: string;
  isbn?: string;
  author?: string;
  replacementCost: number;
  condition?: string;
}

interface WaiverInformation {
  reason: WaiverReason;
  requestedBy: string;
  approvedBy?: string;
  requestDate: Date;
  approvalDate?: Date;
  amount: number;
  justification: string;
  conditions?: string[];
  expirationDate?: Date;
}

interface DisputeInformation {
  status: DisputeStatus;
  submittedBy: string;
  submissionDate: Date;
  reason: string;
  evidence?: string[];
  reviewedBy?: string;
  reviewDate?: Date;
  resolution?: string;
  appealDeadline?: Date;
  escalationLevel: number;
}

interface PaymentRecord {
  id: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  date: Date;
  reference: string;
  gateway?: string;
  transactionId?: string;
  receiptNumber?: string;
  cashierId?: string;
  refundAmount?: number;
  refundDate?: Date;
  refundReason?: string;
  processingFee?: number;
  metadata: Record<string, any>;
}

interface FineAdjustment {
  id: string;
  type: 'increase' | 'decrease' | 'waiver' | 'transfer';
  amount: number;
  reason: string;
  adjustedBy: string;
  date: Date;
  approvalRequired: boolean;
  approvedBy?: string;
  approvalDate?: Date;
  originalAmount: number;
  newAmount: number;
}

interface FineNotification {
  id: string;
  type: 'assessment' | 'reminder' | 'overdue' | 'payment_received' | 'dispute_update';
  method: 'email' | 'sms' | 'postal' | 'phone' | 'in_person';
  sentDate: Date;
  content: string;
  status: 'sent' | 'delivered' | 'failed' | 'bounced';
  retryCount: number;
  lastRetry?: Date;
}

interface FeeStructure {
  id: string;
  name: string;
  description: string;
  type: FeeStructureType;
  itemTypes: string[];
  patronTypes: string[];
  locations: string[];
  isActive: boolean;
  effectiveDate: Date;
  expirationDate?: Date;
  priority: number;
  configuration: FeeConfiguration;
  gracePeriod: GracePeriodSettings;
  maximumLimits: MaximumLimits;
  exemptions: Exemption[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

interface FeeConfiguration {
  baseAmount?: number;
  dailyRate?: number;
  maxDailyRate?: number;
  tiers?: Array<{
    fromDay: number;
    toDay?: number;
    rate: number;
    maxAmount?: number;
  }>;
  percentageRate?: number;
  processingFee?: number;
  replacementMultiplier?: number;
}

interface GracePeriodSettings {
  days: number;
  includeWeekends: boolean;
  includeHolidays: boolean;
  exceptions: Array<{
    patronType: string;
    additionalDays: number;
  }>;
}

interface MaximumLimits {
  perItem?: number;
  perPatron?: number;
  perTransaction?: number;
  perDay?: number;
  lifetime?: number;
}

interface Exemption {
  type: 'patron_type' | 'item_type' | 'location' | 'special_program' | 'first_offense' | 'staff_error' | 'system_error';
  value: string;
  description: string;
  isActive: boolean;
  conditions?: string[];
}

interface FineCalculationContext {
  patronId: string;
  patronType: string;
  itemId: string;
  itemType: string;
  location: string;
  checkoutDate: Date;
  dueDate: Date;
  returnDate?: Date;
  currentDate: Date;
  renewalCount: number;
  isFirstOffense: boolean;
  hasActiveRestrictions: boolean;
  itemValue: number;
  itemCondition?: string;
  specialCircumstances?: string[];
}

interface FineCalculationResult {
  shouldAssessFine: boolean;
  fineType: FineType;
  amount: number;
  dailyRate: number;
  daysOverdue: number;
  gracePeriodDays: number;
  maxAmount: number;
  reason: string;
  calculation: CalculationBreakdown;
  exemptions: string[];
  warnings: string[];
}

interface CalculationBreakdown {
  baseFine: number;
  dailyCharges: number;
  processingFees: number;
  replacementCosts: number;
  adjustments: number;
  total: number;
  appliedExemptions: Array<{
    type: string;
    description: string;
    amountReduced: number;
  }>;
}

interface PaymentPlan {
  id: string;
  patronId: string;
  fineIds: string[];
  totalAmount: number;
  installmentAmount: number;
  frequency: 'weekly' | 'biweekly' | 'monthly';
  startDate: Date;
  endDate: Date;
  nextDueDate: Date;
  installmentsPaid: number;
  totalInstallments: number;
  status: 'active' | 'completed' | 'defaulted' | 'cancelled';
  autoPayEnabled: boolean;
  paymentMethod?: PaymentMethod;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

interface FinancialReport {
  id: string;
  reportType: string;
  parameters: Record<string, any>;
  periodStart: Date;
  periodEnd: Date;
  summary: FinancialSummary;
  details: any;
  generatedBy: string;
  generatedAt: Date;
  format: 'pdf' | 'excel' | 'csv' | 'json';
  filePath?: string;
}

interface FinancialSummary {
  totalFinesAssessed: number;
  totalAmountAssessed: number;
  totalAmountCollected: number;
  totalAmountWaived: number;
  totalAmountDisputed: number;
  totalAmountOutstanding: number;
  collectionRate: number;
  averageFineAmount: number;
  finesByType: Record<FineType, { count: number; amount: number }>;
  paymentsByMethod: Record<PaymentMethod, { count: number; amount: number }>;
  topPatronsFined: Array<{ patronId: string; amount: number; count: number }>;
  trendAnalysis: TrendData[];
}

interface TrendData {
  period: string;
  finesAssessed: number;
  amountCollected: number;
  collectionRate: number;
}

interface BulkFineOperation {
  id: string;
  type: 'assessment' | 'waiver' | 'adjustment' | 'payment';
  criteria: Record<string, any>;
  parameters: Record<string, any>;
  patronIds?: string[];
  fineIds?: string[];
  totalAffected: number;
  processed: number;
  successful: number;
  failed: number;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';
  results: BulkOperationResult[];
  startedBy: string;
  startedAt: Date;
  completedAt?: Date;
  errorLog: string[];
}

interface BulkOperationResult {
  id: string;
  status: 'success' | 'error' | 'skipped';
  message: string;
  originalAmount?: number;
  newAmount?: number;
}

@Injectable()
export class FineCalculationService {
  private readonly logger = new Logger(FineCalculationService.name);

  // Fine Assessment and Calculation
  async calculateFine(context: FineCalculationContext): Promise<FineCalculationResult> {
    try {
      // Get applicable fee structure
      const feeStructure = await this.getFeeStructure(context);
      
      if (!feeStructure) {
        return {
          shouldAssessFine: false,
          fineType: FineType.OVERDUE,
          amount: 0,
          dailyRate: 0,
          daysOverdue: 0,
          gracePeriodDays: 0,
          maxAmount: 0,
          reason: 'No applicable fee structure found',
          calculation: this.getEmptyCalculation(),
          exemptions: [],
          warnings: []
        };
      }

      // Check for exemptions
      const exemptions = await this.checkExemptions(context, feeStructure);
      if (exemptions.length > 0) {
        return {
          shouldAssessFine: false,
          fineType: FineType.OVERDUE,
          amount: 0,
          dailyRate: 0,
          daysOverdue: 0,
          gracePeriodDays: feeStructure.gracePeriod.days,
          maxAmount: 0,
          reason: `Exempt: ${exemptions.join(', ')}`,
          calculation: this.getEmptyCalculation(),
          exemptions,
          warnings: []
        };
      }

      // Calculate overdue days
      const returnDate = context.returnDate || context.currentDate;
      const daysOverdue = this.calculateDaysOverdue(context.dueDate, returnDate, feeStructure.gracePeriod);

      if (daysOverdue <= 0) {
        return {
          shouldAssessFine: false,
          fineType: FineType.OVERDUE,
          amount: 0,
          dailyRate: feeStructure.configuration.dailyRate || 0,
          daysOverdue: 0,
          gracePeriodDays: feeStructure.gracePeriod.days,
          maxAmount: feeStructure.maximumLimits.perItem || 0,
          reason: 'Item not overdue (within grace period)',
          calculation: this.getEmptyCalculation(),
          exemptions: [],
          warnings: []
        };
      }

      // Calculate fine amount based on fee structure type
      const calculation = await this.performFineCalculation(feeStructure, context, daysOverdue);
      
      // Apply maximum limits
      const finalAmount = Math.min(calculation.total, feeStructure.maximumLimits.perItem || calculation.total);

      // Check for warnings
      const warnings = await this.generateWarnings(context, finalAmount, feeStructure);

      return {
        shouldAssessFine: finalAmount > 0,
        fineType: FineType.OVERDUE,
        amount: finalAmount,
        dailyRate: feeStructure.configuration.dailyRate || 0,
        daysOverdue,
        gracePeriodDays: feeStructure.gracePeriod.days,
        maxAmount: feeStructure.maximumLimits.perItem || 0,
        reason: `Overdue ${daysOverdue} days`,
        calculation,
        exemptions: [],
        warnings
      };
    } catch (error) {
      throw new BadRequestException(`Fine calculation failed: ${error.message}`);
    }
  }

  async assessFine(assessmentData: {
    patronId: string;
    itemId?: string;
    transactionId?: string;
    type: FineType;
    amount: number;
    description: string;
    reason: string;
    assessedBy: string;
    dueDate?: Date;
    gracePeriodDays?: number;
    isRecurring?: boolean;
    metadata?: Record<string, any>;
  }): Promise<Fine> {
    try {
      // Validate patron exists and is active
      await this.validatePatronForFine(assessmentData.patronId);

      // Check for duplicate fines
      if (assessmentData.itemId) {
        const existingFine = await this.getActiveFineByItem(assessmentData.patronId, assessmentData.itemId, assessmentData.type);
        if (existingFine) {
          throw new ConflictException('Active fine already exists for this item');
        }
      }

      // Get related item information if applicable
      const relatedItems = assessmentData.itemId ? await this.getRelatedItems([assessmentData.itemId]) : [];

      // Create fine record
      const fine: Fine = {
        id: this.generateId('fine'),
        patronId: assessmentData.patronId,
        itemId: assessmentData.itemId,
        transactionId: assessmentData.transactionId,
        type: assessmentData.type,
        status: FineStatus.ACTIVE,
        amount: assessmentData.amount,
        originalAmount: assessmentData.amount,
        currency: 'USD',
        description: assessmentData.description,
        reason: assessmentData.reason,
        dateAssessed: new Date(),
        dateDue: assessmentData.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
        assessedBy: assessmentData.assessedBy,
        gracePeriodDays: assessmentData.gracePeriodDays || 0,
        isRecurring: assessmentData.isRecurring || false,
        childFineIds: [],
        relatedItems,
        paymentHistory: [],
        adjustmentHistory: [],
        notifications: [],
        tags: [],
        notes: '',
        metadata: assessmentData.metadata || {},
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Save fine record
      await this.saveFine(fine);

      // Send assessment notification
      await this.sendFineNotification(fine, 'assessment');

      // Update patron fine totals
      await this.updatePatronFineTotals(assessmentData.patronId);

      // Log fine assessment
      await this.logFineActivity(fine.id, 'assessed', assessmentData.assessedBy, {
        type: assessmentData.type,
        amount: assessmentData.amount,
        reason: assessmentData.reason
      });

      this.logger.log(`Fine assessed: ${fine.id} for patron ${assessmentData.patronId} - $${assessmentData.amount}`);
      return fine;
    } catch (error) {
      throw new BadRequestException(`Fine assessment failed: ${error.message}`);
    }
  }

  // Payment Processing
  async processPayment(paymentData: {
    fineIds: string[];
    amount: number;
    method: PaymentMethod;
    reference?: string;
    gateway?: string;
    cashierId?: string;
    receiptNumber?: string;
    metadata?: Record<string, any>;
  }): Promise<{
    paymentId: string;
    status: PaymentStatus;
    amountProcessed: number;
    finesUpdated: string[];
    receiptData: any;
  }> {
    try {
      // Validate fines and calculate total
      const fines = await this.validateFinesForPayment(paymentData.fineIds);
      const totalOwed = fines.reduce((sum, fine) => sum + fine.amount, 0);

      if (paymentData.amount > totalOwed) {
        throw new BadRequestException('Payment amount exceeds total owed');
      }

      // Process payment through gateway if applicable
      const paymentResult = await this.processPaymentGateway(paymentData);

      if (paymentResult.status !== PaymentStatus.COMPLETED) {
        throw new BadRequestException(`Payment processing failed: ${paymentResult.message}`);
      }

      // Apply payment to fines
      const paymentAllocation = await this.allocatePaymentToFines(fines, paymentData.amount);
      const finesUpdated: string[] = [];

      for (const allocation of paymentAllocation) {
        const fine = fines.find(f => f.id === allocation.fineId)!;
        
        // Create payment record
        const paymentRecord: PaymentRecord = {
          id: this.generateId('payment'),
          amount: allocation.amount,
          method: paymentData.method,
          status: PaymentStatus.COMPLETED,
          date: new Date(),
          reference: paymentData.reference || paymentResult.transactionId,
          gateway: paymentData.gateway,
          transactionId: paymentResult.transactionId,
          receiptNumber: paymentData.receiptNumber,
          cashierId: paymentData.cashierId,
          metadata: paymentData.metadata || {}
        };

        // Update fine
        fine.amount -= allocation.amount;
        fine.paymentHistory.push(paymentRecord);
        fine.updatedAt = new Date();

        // Update fine status
        if (fine.amount <= 0) {
          fine.status = FineStatus.PAID;
          fine.datePaid = new Date();
        } else if (fine.amount < fine.originalAmount) {
          fine.status = FineStatus.PARTIALLY_PAID;
        }

        await this.saveFine(fine);
        finesUpdated.push(fine.id);

        // Send payment confirmation
        await this.sendFineNotification(fine, 'payment_received');
      }

      // Update patron fine totals
      const patronId = fines[0].patronId;
      await this.updatePatronFineTotals(patronId);

      // Generate receipt
      const receiptData = await this.generateReceipt(paymentData, paymentAllocation, fines);

      this.logger.log(`Payment processed: $${paymentData.amount} for ${finesUpdated.length} fines`);
      return {
        paymentId: paymentResult.transactionId,
        status: PaymentStatus.COMPLETED,
        amountProcessed: paymentData.amount,
        finesUpdated,
        receiptData
      };
    } catch (error) {
      throw new BadRequestException(`Payment processing failed: ${error.message}`);
    }
  }

  async processRefund(refundData: {
    paymentId: string;
    amount: number;
    reason: string;
    processedBy: string;
    method?: PaymentMethod;
  }): Promise<{
    refundId: string;
    status: PaymentStatus;
    amount: number;
  }> {
    try {
      // Find original payment
      const payment = await this.getPaymentRecord(refundData.paymentId);
      if (!payment) {
        throw new NotFoundException('Payment record not found');
      }

      // Validate refund amount
      const alreadyRefunded = payment.refundAmount || 0;
      if (refundData.amount + alreadyRefunded > payment.amount) {
        throw new BadRequestException('Refund amount exceeds original payment');
      }

      // Process refund through gateway
      const refundResult = await this.processRefundGateway(refundData, payment);

      // Update payment record
      payment.refundAmount = (payment.refundAmount || 0) + refundData.amount;
      payment.refundDate = new Date();
      payment.refundReason = refundData.reason;
      payment.status = payment.refundAmount >= payment.amount ? PaymentStatus.REFUNDED : PaymentStatus.COMPLETED;

      // Find and update associated fines
      const fines = await this.getFinesByPayment(refundData.paymentId);
      for (const fine of fines) {
        fine.amount += refundData.amount;
        fine.status = FineStatus.ACTIVE;
        fine.datePaid = undefined;
        fine.updatedAt = new Date();
        await this.saveFine(fine);
      }

      // Update patron totals
      if (fines.length > 0) {
        await this.updatePatronFineTotals(fines[0].patronId);
      }

      this.logger.log(`Refund processed: $${refundData.amount} for payment ${refundData.paymentId}`);
      return {
        refundId: refundResult.transactionId,
        status: refundResult.status,
        amount: refundData.amount
      };
    } catch (error) {
      throw new BadRequestException(`Refund processing failed: ${error.message}`);
    }
  }

  // Fine Waivers and Adjustments
  async waiveFine(waiverData: {
    fineId: string;
    amount: number;
    reason: WaiverReason;
    justification: string;
    requestedBy: string;
    approvedBy?: string;
    conditions?: string[];
  }): Promise<Fine> {
    try {
      const fine = await this.getFine(waiverData.fineId);
      
      if (fine.status === FineStatus.PAID) {
        throw new BadRequestException('Cannot waive a paid fine');
      }

      if (waiverData.amount > fine.amount) {
        throw new BadRequestException('Waiver amount exceeds fine amount');
      }

      // Check if approval is required
      const requiresApproval = await this.checkWaiverApprovalRequired(waiverData);
      
      if (requiresApproval && !waiverData.approvedBy) {
        throw new BadRequestException('Waiver requires supervisor approval');
      }

      // Create waiver information
      const waiverInfo: WaiverInformation = {
        reason: waiverData.reason,
        requestedBy: waiverData.requestedBy,
        approvedBy: waiverData.approvedBy,
        requestDate: new Date(),
        approvalDate: waiverData.approvedBy ? new Date() : undefined,
        amount: waiverData.amount,
        justification: waiverData.justification,
        conditions: waiverData.conditions
      };

      // Update fine
      fine.amount -= waiverData.amount;
      fine.waiverInformation = waiverInfo;
      fine.updatedAt = new Date();

      // Update status
      if (fine.amount <= 0) {
        fine.status = FineStatus.WAIVED;
      }

      // Create adjustment record
      const adjustment: FineAdjustment = {
        id: this.generateId('adjustment'),
        type: 'waiver',
        amount: waiverData.amount,
        reason: `${waiverData.reason}: ${waiverData.justification}`,
        adjustedBy: waiverData.requestedBy,
        date: new Date(),
        approvalRequired: requiresApproval,
        approvedBy: waiverData.approvedBy,
        approvalDate: waiverData.approvedBy ? new Date() : undefined,
        originalAmount: fine.amount + waiverData.amount,
        newAmount: fine.amount
      };

      fine.adjustmentHistory.push(adjustment);
      await this.saveFine(fine);

      // Update patron totals
      await this.updatePatronFineTotals(fine.patronId);

      // Log waiver
      await this.logFineActivity(fine.id, 'waived', waiverData.requestedBy, {
        amount: waiverData.amount,
        reason: waiverData.reason,
        justification: waiverData.justification
      });

      this.logger.log(`Fine waived: ${fine.id} - $${waiverData.amount} by ${waiverData.requestedBy}`);
      return fine;
    } catch (error) {
      throw new BadRequestException(`Fine waiver failed: ${error.message}`);
    }
  }

  async adjustFine(adjustmentData: {
    fineId: string;
    type: 'increase' | 'decrease';
    amount: number;
    reason: string;
    adjustedBy: string;
    requiresApproval?: boolean;
    approvedBy?: string;
  }): Promise<Fine> {
    try {
      const fine = await this.getFine(adjustmentData.fineId);
      
      if (fine.status === FineStatus.PAID) {
        throw new BadRequestException('Cannot adjust a paid fine');
      }

      const oldAmount = fine.amount;
      const adjustmentAmount = adjustmentData.type === 'increase' 
        ? adjustmentData.amount 
        : -adjustmentData.amount;

      const newAmount = Math.max(0, fine.amount + adjustmentAmount);

      // Check approval requirements
      if (adjustmentData.requiresApproval && !adjustmentData.approvedBy) {
        throw new BadRequestException('Adjustment requires supervisor approval');
      }

      // Create adjustment record
      const adjustment: FineAdjustment = {
        id: this.generateId('adjustment'),
        type: adjustmentData.type,
        amount: Math.abs(adjustmentAmount),
        reason: adjustmentData.reason,
        adjustedBy: adjustmentData.adjustedBy,
        date: new Date(),
        approvalRequired: adjustmentData.requiresApproval || false,
        approvedBy: adjustmentData.approvedBy,
        approvalDate: adjustmentData.approvedBy ? new Date() : undefined,
        originalAmount: oldAmount,
        newAmount: newAmount
      };

      // Update fine
      fine.amount = newAmount;
      fine.adjustmentHistory.push(adjustment);
      fine.updatedAt = new Date();

      // Update status if needed
      if (fine.amount <= 0 && fine.status === FineStatus.ACTIVE) {
        fine.status = FineStatus.CANCELLED;
      }

      await this.saveFine(fine);

      // Update patron totals
      await this.updatePatronFineTotals(fine.patronId);

      // Log adjustment
      await this.logFineActivity(fine.id, 'adjusted', adjustmentData.adjustedBy, {
        type: adjustmentData.type,
        amount: adjustmentData.amount,
        oldAmount,
        newAmount,
        reason: adjustmentData.reason
      });

      this.logger.log(`Fine adjusted: ${fine.id} from $${oldAmount} to $${newAmount} by ${adjustmentData.adjustedBy}`);
      return fine;
    } catch (error) {
      throw new BadRequestException(`Fine adjustment failed: ${error.message}`);
    }
  }

  // Dispute Management
  async submitDispute(disputeData: {
    fineId: string;
    submittedBy: string;
    reason: string;
    evidence?: string[];
  }): Promise<Fine> {
    try {
      const fine = await this.getFine(disputeData.fineId);
      
      if (fine.status === FineStatus.DISPUTED) {
        throw new ConflictException('Fine is already under dispute');
      }

      if (fine.status === FineStatus.PAID) {
        throw new BadRequestException('Cannot dispute a paid fine');
      }

      // Create dispute information
      const disputeInfo: DisputeInformation = {
        status: DisputeStatus.SUBMITTED,
        submittedBy: disputeData.submittedBy,
        submissionDate: new Date(),
        reason: disputeData.reason,
        evidence: disputeData.evidence,
        escalationLevel: 1
      };

      // Update fine status
      fine.status = FineStatus.DISPUTED;
      fine.disputeInformation = disputeInfo;
      fine.updatedAt = new Date();

      await this.saveFine(fine);

      // Send dispute notification to staff
      await this.sendDisputeNotification(fine);

      // Log dispute submission
      await this.logFineActivity(fine.id, 'disputed', disputeData.submittedBy, {
        reason: disputeData.reason,
        evidence: disputeData.evidence?.length || 0
      });

      this.logger.log(`Dispute submitted for fine: ${fine.id} by ${disputeData.submittedBy}`);
      return fine;
    } catch (error) {
      throw new BadRequestException(`Dispute submission failed: ${error.message}`);
    }
  }

  async resolveDispute(resolutionData: {
    fineId: string;
    status: DisputeStatus;
    resolution: string;
    reviewedBy: string;
    adjustmentAmount?: number;
  }): Promise<Fine> {
    try {
      const fine = await this.getFine(resolutionData.fineId);
      
      if (!fine.disputeInformation) {
        throw new BadRequestException('No active dispute found for this fine');
      }

      // Update dispute information
      fine.disputeInformation.status = resolutionData.status;
      fine.disputeInformation.resolution = resolutionData.resolution;
      fine.disputeInformation.reviewedBy = resolutionData.reviewedBy;
      fine.disputeInformation.reviewDate = new Date();

      // Update fine status based on resolution
      switch (resolutionData.status) {
        case DisputeStatus.APPROVED:
          if (resolutionData.adjustmentAmount) {
            fine.amount = Math.max(0, fine.amount - resolutionData.adjustmentAmount);
            if (fine.amount <= 0) {
              fine.status = FineStatus.WAIVED;
            } else {
              fine.status = FineStatus.ACTIVE;
            }
          } else {
            fine.status = FineStatus.WAIVED;
            fine.amount = 0;
          }
          break;
        
        case DisputeStatus.DENIED:
          fine.status = FineStatus.ACTIVE;
          break;
        
        case DisputeStatus.RESOLVED:
          fine.status = FineStatus.ACTIVE;
          break;
      }

      fine.updatedAt = new Date();
      await this.saveFine(fine);

      // Send resolution notification
      await this.sendFineNotification(fine, 'dispute_update');

      // Update patron totals
      await this.updatePatronFineTotals(fine.patronId);

      // Log dispute resolution
      await this.logFineActivity(fine.id, 'dispute_resolved', resolutionData.reviewedBy, {
        status: resolutionData.status,
        resolution: resolutionData.resolution,
        adjustmentAmount: resolutionData.adjustmentAmount
      });

      this.logger.log(`Dispute resolved for fine: ${fine.id} - ${resolutionData.status} by ${resolutionData.reviewedBy}`);
      return fine;
    } catch (error) {
      throw new BadRequestException(`Dispute resolution failed: ${error.message}`);
    }
  }

  // Reporting and Analytics
  async generateFinancialReport(reportParams: {
    type: 'summary' | 'detailed' | 'trend' | 'patron' | 'item';
    startDate: Date;
    endDate: Date;
    patronIds?: string[];
    itemTypes?: string[];
    fineTypes?: FineType[];
    includeWaived?: boolean;
    includeDisputed?: boolean;
    groupBy?: 'day' | 'week' | 'month' | 'patron' | 'type';
    format: 'pdf' | 'excel' | 'csv' | 'json';
  }, generatedBy: string): Promise<FinancialReport> {
    try {
      // Gather financial data
      const summary = await this.calculateFinancialSummary(reportParams);
      const details = await this.gatherReportDetails(reportParams);

      const report: FinancialReport = {
        id: this.generateId('report'),
        reportType: reportParams.type,
        parameters: reportParams,
        periodStart: reportParams.startDate,
        periodEnd: reportParams.endDate,
        summary,
        details,
        generatedBy,
        generatedAt: new Date(),
        format: reportParams.format
      };

      // Generate report file
      report.filePath = await this.generateReportFile(report);

      this.logger.log(`Financial report generated: ${report.id} (${reportParams.type})`);
      return report;
    } catch (error) {
      throw new BadRequestException(`Report generation failed: ${error.message}`);
    }
  }

  async getPatronFineHistory(patronId: string, options?: {
    startDate?: Date;
    endDate?: Date;
    status?: FineStatus;
    includePayments?: boolean;
  }): Promise<{
    fines: Fine[];
    summary: {
      totalFines: number;
      totalAmount: number;
      totalPaid: number;
      totalWaived: number;
      outstandingAmount: number;
    };
  }> {
    try {
      const fines = await this.getFinesByPatron(patronId, options);
      
      const summary = {
        totalFines: fines.length,
        totalAmount: fines.reduce((sum, f) => sum + f.originalAmount, 0),
        totalPaid: fines.reduce((sum, f) => sum + f.paymentHistory.reduce((pSum, p) => pSum + p.amount, 0), 0),
        totalWaived: fines.reduce((sum, f) => sum + (f.waiverInformation?.amount || 0), 0),
        outstandingAmount: fines.filter(f => f.status === FineStatus.ACTIVE || f.status === FineStatus.PARTIALLY_PAID)
          .reduce((sum, f) => sum + f.amount, 0)
      };

      return { fines, summary };
    } catch (error) {
      throw new BadRequestException(`Failed to get patron fine history: ${error.message}`);
    }
  }

  // Bulk Operations
  async bulkWaiveFines(bulkData: {
    criteria: Record<string, any>;
    fineIds?: string[];
    reason: WaiverReason;
    justification: string;
    processedBy: string;
    approvedBy?: string;
  }): Promise<BulkFineOperation> {
    try {
      const operation: BulkFineOperation = {
        id: this.generateId('bulk_op'),
        type: 'waiver',
        criteria: bulkData.criteria,
        parameters: {
          reason: bulkData.reason,
          justification: bulkData.justification,
          approvedBy: bulkData.approvedBy
        },
        fineIds: bulkData.fineIds,
        totalAffected: 0,
        processed: 0,
        successful: 0,
        failed: 0,
        status: 'pending',
        results: [],
        startedBy: bulkData.processedBy,
        startedAt: new Date(),
        errorLog: []
      };

      // Process bulk waiver
      await this.processBulkWaiver(operation, bulkData);

      this.logger.log(`Bulk waiver operation completed: ${operation.id} - ${operation.successful}/${operation.totalAffected} successful`);
      return operation;
    } catch (error) {
      throw new BadRequestException(`Bulk waiver failed: ${error.message}`);
    }
  }

  // Private helper methods
  private async getFeeStructure(context: FineCalculationContext): Promise<FeeStructure | null> {
    // Mock fee structure retrieval
    return {
      id: 'fee_001',
      name: 'Standard Overdue Fees',
      description: 'Standard overdue fee structure for general collection',
      type: FeeStructureType.DAILY_RATE,
      itemTypes: ['book', 'dvd', 'cd'],
      patronTypes: ['undergraduate', 'graduate', 'faculty'],
      locations: ['main_library'],
      isActive: true,
      effectiveDate: new Date('2024-01-01'),
      priority: 1,
      configuration: {
        dailyRate: 0.50,
        maxDailyRate: 2.00,
        processingFee: 5.00
      },
      gracePeriod: {
        days: 3,
        includeWeekends: false,
        includeHolidays: false,
        exceptions: []
      },
      maximumLimits: {
        perItem: 50.00,
        perPatron: 200.00
      },
      exemptions: [],
      createdBy: 'system',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async checkExemptions(context: FineCalculationContext, feeStructure: FeeStructure): Promise<string[]> {
    const exemptions: string[] = [];
    
    // Check for first offense exemption
    if (context.isFirstOffense && feeStructure.exemptions.some(e => e.type === 'first_offense')) {
      exemptions.push('First offense');
    }
    
    return exemptions;
  }

  private calculateDaysOverdue(dueDate: Date, returnDate: Date, gracePeriod: GracePeriodSettings): number {
    const dueDateWithGrace = new Date(dueDate);
    dueDateWithGrace.setDate(dueDateWithGrace.getDate() + gracePeriod.days);
    
    if (returnDate <= dueDateWithGrace) {
      return 0;
    }
    
    return Math.ceil((returnDate.getTime() - dueDateWithGrace.getTime()) / (1000 * 60 * 60 * 24));
  }

  private async performFineCalculation(feeStructure: FeeStructure, context: FineCalculationContext, daysOverdue: number): Promise<CalculationBreakdown> {
    const calculation: CalculationBreakdown = {
      baseFine: 0,
      dailyCharges: 0,
      processingFees: 0,
      replacementCosts: 0,
      adjustments: 0,
      total: 0,
      appliedExemptions: []
    };

    switch (feeStructure.type) {
      case FeeStructureType.DAILY_RATE:
        calculation.dailyCharges = daysOverdue * (feeStructure.configuration.dailyRate || 0);
        break;
      
      case FeeStructureType.FLAT_RATE:
        calculation.baseFine = feeStructure.configuration.baseAmount || 0;
        break;
      
      case FeeStructureType.GRADUATED:
        calculation.dailyCharges = this.calculateGraduatedFine(feeStructure, daysOverdue);
        break;
    }

    calculation.processingFees = feeStructure.configuration.processingFee || 0;
    calculation.total = calculation.baseFine + calculation.dailyCharges + calculation.processingFees + calculation.replacementCosts + calculation.adjustments;

    return calculation;
  }

  private calculateGraduatedFine(feeStructure: FeeStructure, daysOverdue: number): number {
    let total = 0;
    const tiers = feeStructure.configuration.tiers || [];

    for (const tier of tiers) {
      const tierStart = tier.fromDay;
      const tierEnd = tier.toDay || daysOverdue;
      
      if (daysOverdue <= tierStart) {
        break;
      }
      
      const daysInTier = Math.min(daysOverdue, tierEnd) - tierStart + 1;
      total += daysInTier * tier.rate;
    }

    return total;
  }

  private async generateWarnings(context: FineCalculationContext, amount: number, feeStructure: FeeStructure): Promise<string[]> {
    const warnings: string[] = [];
    
    if (amount >= (feeStructure.maximumLimits.perItem || 0)) {
      warnings.push('Fine amount has reached maximum limit');
    }
    
    return warnings;
  }

  private getEmptyCalculation(): CalculationBreakdown {
    return {
      baseFine: 0,
      dailyCharges: 0,
      processingFees: 0,
      replacementCosts: 0,
      adjustments: 0,
      total: 0,
      appliedExemptions: []
    };
  }

  private async validatePatronForFine(patronId: string): Promise<void> {
    // Mock validation
  }

  private async getActiveFineByItem(patronId: string, itemId: string, type: FineType): Promise<Fine | null> {
    // Mock implementation
    return null;
  }

  private async getRelatedItems(itemIds: string[]): Promise<RelatedItem[]> {
    // Mock implementation
    return [];
  }

  private async saveFine(fine: Fine): Promise<void> {
    // Mock implementation
    this.logger.debug(`Saved fine: ${fine.id}`);
  }

  private async sendFineNotification(fine: Fine, type: string): Promise<void> {
    // Mock implementation
    this.logger.debug(`Sent ${type} notification for fine: ${fine.id}`);
  }

  private async updatePatronFineTotals(patronId: string): Promise<void> {
    // Mock implementation
    this.logger.debug(`Updated fine totals for patron: ${patronId}`);
  }

  private async logFineActivity(fineId: string, activity: string, userId: string, metadata: any): Promise<void> {
    // Mock implementation
    this.logger.debug(`Logged activity for fine ${fineId}: ${activity}`);
  }

  private async validateFinesForPayment(fineIds: string[]): Promise<Fine[]> {
    // Mock implementation
    return [];
  }

  private async processPaymentGateway(paymentData: any): Promise<any> {
    // Mock implementation
    return {
      status: PaymentStatus.COMPLETED,
      transactionId: this.generateId('txn'),
      message: 'Success'
    };
  }

  private async allocatePaymentToFines(fines: Fine[], amount: number): Promise<Array<{ fineId: string; amount: number }>> {
    // Mock implementation
    return fines.map(fine => ({
      fineId: fine.id,
      amount: Math.min(fine.amount, amount / fines.length)
    }));
  }

  private async generateReceipt(paymentData: any, allocation: any[], fines: Fine[]): Promise<any> {
    // Mock implementation
    return {
      receiptNumber: this.generateId('receipt'),
      date: new Date(),
      totalAmount: paymentData.amount,
      method: paymentData.method
    };
  }

  private async getFine(fineId: string): Promise<Fine> {
    // Mock implementation
    return {
      id: fineId,
      patronId: 'patron_001',
      type: FineType.OVERDUE,
      status: FineStatus.ACTIVE,
      amount: 10.00,
      originalAmount: 10.00,
      currency: 'USD',
      description: 'Overdue fine',
      reason: 'Item returned late',
      dateAssessed: new Date(),
      dateDue: new Date(),
      assessedBy: 'system',
      gracePeriodDays: 3,
      isRecurring: false,
      childFineIds: [],
      relatedItems: [],
      paymentHistory: [],
      adjustmentHistory: [],
      notifications: [],
      tags: [],
      notes: '',
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async checkWaiverApprovalRequired(waiverData: any): Promise<boolean> {
    // Mock implementation - require approval for amounts over $25
    return waiverData.amount > 25;
  }

  private async getPaymentRecord(paymentId: string): Promise<PaymentRecord | null> {
    // Mock implementation
    return null;
  }

  private async processRefundGateway(refundData: any, payment: PaymentRecord): Promise<any> {
    // Mock implementation
    return {
      status: PaymentStatus.REFUNDED,
      transactionId: this.generateId('refund')
    };
  }

  private async getFinesByPayment(paymentId: string): Promise<Fine[]> {
    // Mock implementation
    return [];
  }

  private async sendDisputeNotification(fine: Fine): Promise<void> {
    // Mock implementation
    this.logger.debug(`Sent dispute notification for fine: ${fine.id}`);
  }

  private async calculateFinancialSummary(params: any): Promise<FinancialSummary> {
    // Mock implementation
    return {
      totalFinesAssessed: 1250,
      totalAmountAssessed: 15750.00,
      totalAmountCollected: 12600.00,
      totalAmountWaived: 1890.00,
      totalAmountDisputed: 315.00,
      totalAmountOutstanding: 945.00,
      collectionRate: 80.0,
      averageFineAmount: 12.60,
      finesByType: {
        [FineType.OVERDUE]: { count: 980, amount: 12250.00 },
        [FineType.LOST_ITEM]: { count: 45, amount: 2250.00 },
        [FineType.DAMAGED_ITEM]: { count: 15, amount: 750.00 }
      } as Record<FineType, { count: number; amount: number }>,
      paymentsByMethod: {
        [PaymentMethod.CREDIT_CARD]: { count: 450, amount: 8750.00 },
        [PaymentMethod.CASH]: { count: 320, amount: 2980.00 },
        [PaymentMethod.ONLINE_PAYMENT]: { count: 180, amount: 870.00 }
      } as Record<PaymentMethod, { count: number; amount: number }>,
      topPatronsFined: [
        { patronId: 'patron_001', amount: 125.50, count: 8 },
        { patronId: 'patron_002', amount: 98.75, count: 6 }
      ],
      trendAnalysis: []
    };
  }

  private async gatherReportDetails(params: any): Promise<any> {
    // Mock implementation
    return { reportType: params.type, data: [] };
  }

  private async generateReportFile(report: FinancialReport): Promise<string> {
    // Mock implementation
    return `/reports/financial/${report.id}.${report.format}`;
  }

  private async getFinesByPatron(patronId: string, options?: any): Promise<Fine[]> {
    // Mock implementation
    return [];
  }

  private async processBulkWaiver(operation: BulkFineOperation, bulkData: any): Promise<void> {
    // Mock implementation
    operation.status = 'completed';
    operation.completedAt = new Date();
    operation.totalAffected = 10;
    operation.successful = 8;
    operation.failed = 2;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}