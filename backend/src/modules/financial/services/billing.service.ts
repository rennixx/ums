import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { FeeStructureService } from './fee-structure.service';

// Interfaces for billing system
interface BillingCycle {
  id: string;
  name: string;
  description?: string;
  frequency: 'MONTHLY' | 'QUARTERLY' | 'SEMESTER' | 'ANNUAL' | 'CUSTOM';
  billGenerationDay: number; // Day of month/period to generate bills
  dueDate: Date | string; // Relative due date (e.g., "+30 days")
  dueDateDays?: number; // Number of days from bill generation to due date
  isActive: boolean;
  applicableTo: {
    feeTypes?: string[];
    programs?: string[];
    studentStatuses?: string[];
  };
  autoGenerate: boolean;
  reminderSchedule: ReminderSchedule[];
  lateFeeConfig?: LateFeeConfiguration;
  createdAt: Date;
  updatedAt: Date;
}

interface ReminderSchedule {
  daysBeforeDue: number;
  reminderType: 'EMAIL' | 'SMS' | 'PORTAL' | 'ALL';
  template: string;
  isEnabled: boolean;
}

interface LateFeeConfiguration {
  isEnabled: boolean;
  gracePeriodDays: number;
  feeType: 'FIXED' | 'PERCENTAGE';
  feeAmount: number;
  maxLateFee?: number;
  compoundingRules?: {
    isEnabled: boolean;
    intervalDays: number;
    maxCompounds?: number;
  };
}

interface BillTemplate {
  id: string;
  name: string;
  description?: string;
  templateType: 'TUITION' | 'FEES' | 'HOUSING' | 'GENERAL' | 'CUSTOM';
  headerText: string;
  footerText: string;
  paymentInstructions: string;
  includeBreakdown: boolean;
  includeDiscounts: boolean;
  includePaymentPlan: boolean;
  customFields: CustomField[];
  styling: TemplateStyle;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface CustomField {
  name: string;
  label: string;
  type: 'TEXT' | 'NUMBER' | 'DATE' | 'BOOLEAN';
  isRequired: boolean;
  defaultValue?: any;
  position: number;
}

interface TemplateStyle {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  fontSize: number;
  logoUrl?: string;
  includeUniversityHeader: boolean;
}

interface BillRecord {
  id: string;
  billNumber: string;
  studentId: string;
  termId: string;
  billingCycleId: string;
  templateId: string;
  billDate: Date;
  dueDate: Date;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: 'DRAFT' | 'SENT' | 'VIEWED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  lineItems: BillLineItem[];
  discounts: BillDiscount[];
  paymentPlan?: PaymentPlanInfo;
  lateFees: LateFeeRecord[];
  notes?: string;
  metadata: Record<string, any>;
  sentAt?: Date;
  viewedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface BillLineItem {
  id: string;
  feeStructureId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  category: string;
  isRefundable: boolean;
  metadata?: Record<string, any>;
}

interface BillDiscount {
  id: string;
  name: string;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT';
  value: number;
  discountAmount: number;
  appliedTo: string[]; // Line item IDs
  conditions: Record<string, any>;
}

interface PaymentPlanInfo {
  planId: string;
  planName: string;
  installments: InstallmentInfo[];
  setupFee?: number;
  interestRate?: number;
}

interface InstallmentInfo {
  sequence: number;
  amount: number;
  dueDate: Date;
  isPaid: boolean;
  paidDate?: Date;
  paidAmount?: number;
}

interface LateFeeRecord {
  id: string;
  amount: number;
  appliedDate: Date;
  daysLate: number;
  waived: boolean;
  waivedBy?: string;
  waivedReason?: string;
}

interface BillingRun {
  id: string;
  name: string;
  description?: string;
  runDate: Date;
  billingCycleId: string;
  termId: string;
  criteria: BillingCriteria;
  summary: BillingRunSummary;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  errors: BillingError[];
  createdBy: string;
  createdAt: Date;
  completedAt?: Date;
}

interface BillingCriteria {
  studentIds?: string[];
  programs?: string[];
  levels?: string[];
  residencyStatus?: string[];
  enrollmentStatus?: string[];
  customFilters?: Record<string, any>;
}

interface BillingRunSummary {
  totalStudents: number;
  billsGenerated: number;
  totalAmount: number;
  errors: number;
  processing: number;
  completed: number;
}

interface BillingError {
  studentId: string;
  errorType: string;
  errorMessage: string;
  timestamp: Date;
}

interface BulkBillOperation {
  operationType: 'GENERATE' | 'SEND' | 'CANCEL' | 'REGENERATE';
  criteria: BillingCriteria;
  options: {
    billingCycleId?: string;
    templateId?: string;
    dueDate?: Date;
    sendImmediately?: boolean;
    overrideExisting?: boolean;
  };
}

interface BillAnalytics {
  totalBills: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  overdueAmount: number;
  collectionRate: number;
  averagePaymentTime: number;
  statusBreakdown: Record<string, number>;
  trends: {
    date: Date;
    billsGenerated: number;
    totalAmount: number;
    paidAmount: number;
  }[];
  topCategories: {
    category: string;
    amount: number;
    percentage: number;
  }[];
}

@Injectable()
export class BillingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly feeStructureService: FeeStructureService
  ) {}

  // Create billing cycle
  async createBillingCycle(cycle: Partial<BillingCycle>): Promise<BillingCycle> {
    try {
      this.validateBillingCycle(cycle);

      const billingCycle = {
        id: `cycle_${Date.now()}`,
        name: cycle.name,
        description: cycle.description,
        frequency: cycle.frequency,
        billGenerationDay: cycle.billGenerationDay || 1,
        dueDate: cycle.dueDate,
        dueDateDays: cycle.dueDateDays || 30,
        isActive: cycle.isActive ?? true,
        applicableTo: cycle.applicableTo || {},
        autoGenerate: cycle.autoGenerate ?? true,
        reminderSchedule: cycle.reminderSchedule || [],
        lateFeeConfig: cycle.lateFeeConfig,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return billingCycle as BillingCycle;
    } catch (error) {
      throw new BadRequestException(`Failed to create billing cycle: ${error.message}`);
    }
  }

  // Generate bills for a billing cycle
  async generateBills(
    billingCycleId: string,
    termId: string,
    criteria: BillingCriteria,
    options: {
      templateId?: string;
      dryRun?: boolean;
      sendImmediately?: boolean;
    } = {}
  ): Promise<BillingRun> {
    try {
      const billingCycle = await this.getBillingCycle(billingCycleId);
      const template = options.templateId ? await this.getBillTemplate(options.templateId) : await this.getDefaultTemplate();

      // Create billing run
      const billingRun: BillingRun = {
        id: `run_${Date.now()}`,
        name: `Billing Run - ${new Date().toISOString()}`,
        runDate: new Date(),
        billingCycleId,
        termId,
        criteria,
        summary: {
          totalStudents: 0,
          billsGenerated: 0,
          totalAmount: 0,
          errors: 0,
          processing: 0,
          completed: 0
        },
        status: 'PENDING',
        errors: [],
        createdBy: 'system', // In real implementation, get from auth context
        createdAt: new Date()
      };

      if (options.dryRun) {
        return await this.simulateBillingRun(billingRun, billingCycle, template);
      }

      // Get eligible students
      const students = await this.getEligibleStudents(criteria, termId);
      billingRun.summary.totalStudents = students.length;
      billingRun.status = 'RUNNING';

      // Generate bills for each student
      for (const student of students) {
        try {
          const bill = await this.generateStudentBill(student, termId, billingCycle, template);
          billingRun.summary.billsGenerated++;
          billingRun.summary.totalAmount += bill.totalAmount;
          billingRun.summary.completed++;

          if (options.sendImmediately) {
            await this.sendBill(bill.id);
          }
        } catch (error) {
          billingRun.errors.push({
            studentId: student.id,
            errorType: 'GENERATION_ERROR',
            errorMessage: error.message,
            timestamp: new Date()
          });
          billingRun.summary.errors++;
        }
      }

      billingRun.status = 'COMPLETED';
      billingRun.completedAt = new Date();

      return billingRun;
    } catch (error) {
      throw new BadRequestException(`Failed to generate bills: ${error.message}`);
    }
  }

  // Generate bill for individual student
  async generateStudentBill(
    student: any,
    termId: string,
    billingCycle: BillingCycle,
    template: BillTemplate
  ): Promise<BillRecord> {
    try {
      // Calculate fees for the student
      const feeCalculation = await this.feeStructureService.calculateStudentFees(
        student.id,
        termId,
        {
          programId: student.programId,
          level: student.level,
          creditHours: student.creditHours,
          residencyStatus: student.residencyStatus,
          enrollmentStatus: student.enrollmentStatus,
          housingSelection: student.housingSelection,
          mealPlanSelection: student.mealPlanSelection
        }
      );

      // Create bill line items from fee calculation
      const lineItems: BillLineItem[] = feeCalculation.breakdown.map((item, index) => ({
        id: `line_${Date.now()}_${index}`,
        feeStructureId: item.feeId,
        description: item.description || item.name,
        quantity: item.units || 1,
        unitPrice: item.rate || item.baseAmount,
        totalPrice: item.calculatedAmount,
        category: item.type,
        isRefundable: true, // Would come from fee structure
        metadata: {
          baseAmount: item.baseAmount,
          units: item.units,
          rate: item.rate
        }
      }));

      // Create bill discounts
      const discounts: BillDiscount[] = feeCalculation.applicableDiscounts.map((discount, index) => ({
        id: `discount_${Date.now()}_${index}`,
        name: discount.name,
        type: discount.type as 'PERCENTAGE' | 'FIXED_AMOUNT',
        value: discount.value,
        discountAmount: discount.discountAmount,
        appliedTo: discount.appliedTo,
        conditions: {}
      }));

      // Calculate due date
      const dueDate = this.calculateDueDate(billingCycle);

      // Create bill record
      const bill: BillRecord = {
        id: `bill_${Date.now()}`,
        billNumber: this.generateBillNumber(),
        studentId: student.id,
        termId,
        billingCycleId: billingCycle.id,
        templateId: template.id,
        billDate: new Date(),
        dueDate,
        totalAmount: feeCalculation.totalAmount,
        paidAmount: 0,
        balanceAmount: feeCalculation.totalAmount,
        status: 'DRAFT',
        lineItems,
        discounts,
        paymentPlan: feeCalculation.paymentSchedule?.length > 1 ? {
          planId: 'default_installment',
          planName: 'Standard Payment Plan',
          installments: feeCalculation.paymentSchedule.map(installment => ({
            sequence: installment.sequence,
            amount: installment.amount,
            dueDate: installment.dueDate,
            isPaid: installment.isPaid,
            paidDate: installment.paidDate,
            paidAmount: installment.paidAmount
          }))
        } : undefined,
        lateFees: [],
        metadata: {
          feeCalculationId: `calc_${Date.now()}`,
          generatedBy: 'AUTO_BILLING',
          studentData: student
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return bill;
    } catch (error) {
      throw new BadRequestException(`Failed to generate bill for student ${student.id}: ${error.message}`);
    }
  }

  // Send bill to student
  async sendBill(billId: string, method: 'EMAIL' | 'PORTAL' | 'BOTH' = 'BOTH'): Promise<void> {
    try {
      const bill = await this.getBillRecord(billId);
      
      if (bill.status === 'SENT') {
        throw new ConflictException('Bill has already been sent');
      }

      // Generate bill document
      const billDocument = await this.generateBillDocument(bill);

      // Send via email
      if (method === 'EMAIL' || method === 'BOTH') {
        await this.sendBillEmail(bill, billDocument);
      }

      // Post to student portal
      if (method === 'PORTAL' || method === 'BOTH') {
        await this.postBillToPortal(bill);
      }

      // Update bill status
      await this.updateBillStatus(billId, 'SENT', { sentAt: new Date() });

      // Schedule reminders
      await this.scheduleReminders(bill);
    } catch (error) {
      throw new BadRequestException(`Failed to send bill: ${error.message}`);
    }
  }

  // Process payment against bill
  async processPayment(
    billId: string,
    paymentAmount: number,
    paymentMethod: string,
    paymentReference: string
  ): Promise<void> {
    try {
      const bill = await this.getBillRecord(billId);
      
      if (bill.status === 'PAID') {
        throw new ConflictException('Bill is already paid in full');
      }

      const newPaidAmount = bill.paidAmount + paymentAmount;
      const newBalanceAmount = bill.totalAmount - newPaidAmount;

      // Determine new status
      let newStatus: BillRecord['status'];
      if (newBalanceAmount <= 0) {
        newStatus = 'PAID';
      } else if (newPaidAmount > 0) {
        newStatus = 'PARTIALLY_PAID';
      } else {
        newStatus = bill.status;
      }

      // Update bill
      await this.updateBill(billId, {
        paidAmount: newPaidAmount,
        balanceAmount: Math.max(0, newBalanceAmount),
        status: newStatus,
        metadata: {
          ...bill.metadata,
          lastPayment: {
            amount: paymentAmount,
            method: paymentMethod,
            reference: paymentReference,
            date: new Date()
          }
        }
      });

      // Update payment plan installments if applicable
      if (bill.paymentPlan) {
        await this.updatePaymentPlanProgress(bill, paymentAmount);
      }

      // Send payment confirmation
      await this.sendPaymentConfirmation(bill, paymentAmount, paymentReference);
    } catch (error) {
      throw new BadRequestException(`Failed to process payment: ${error.message}`);
    }
  }

  // Apply late fees
  async applyLateFees(): Promise<{
    processed: number;
    totalFees: number;
    errors: string[];
  }> {
    try {
      const overdueBills = await this.getOverdueBills();
      let processed = 0;
      let totalFees = 0;
      const errors: string[] = [];

      for (const bill of overdueBills) {
        try {
          const billingCycle = await this.getBillingCycle(bill.billingCycleId);
          
          if (billingCycle.lateFeeConfig?.isEnabled) {
            const lateFeeAmount = await this.calculateLateFee(bill, billingCycle.lateFeeConfig);
            
            if (lateFeeAmount > 0) {
              await this.addLateFee(bill.id, lateFeeAmount);
              processed++;
              totalFees += lateFeeAmount;
            }
          }
        } catch (error) {
          errors.push(`Bill ${bill.id}: ${error.message}`);
        }
      }

      return { processed, totalFees, errors };
    } catch (error) {
      throw new BadRequestException(`Failed to apply late fees: ${error.message}`);
    }
  }

  // Get billing analytics
  async getBillingAnalytics(filters: {
    startDate?: Date;
    endDate?: Date;
    termId?: string;
    status?: string[];
  } = {}): Promise<BillAnalytics> {
    try {
      // Mock analytics data
      return {
        totalBills: 5000,
        totalAmount: 75000000, // $75M
        paidAmount: 60000000,   // $60M
        outstandingAmount: 15000000, // $15M
        overdueAmount: 2000000,  // $2M
        collectionRate: 80.0,    // 80%
        averagePaymentTime: 15,  // 15 days
        statusBreakdown: {
          'PAID': 3500,
          'PARTIALLY_PAID': 800,
          'SENT': 500,
          'OVERDUE': 200
        },
        trends: [
          {
            date: new Date('2025-01-01'),
            billsGenerated: 1200,
            totalAmount: 18000000,
            paidAmount: 14400000
          },
          {
            date: new Date('2025-02-01'),
            billsGenerated: 1100,
            totalAmount: 16500000,
            paidAmount: 13200000
          }
        ],
        topCategories: [
          { category: 'TUITION', amount: 50000000, percentage: 66.7 },
          { category: 'HOUSING', amount: 15000000, percentage: 20.0 },
          { category: 'FEES', amount: 10000000, percentage: 13.3 }
        ]
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get analytics: ${error.message}`);
    }
  }

  // Bulk bill operations
  async performBulkOperation(operation: BulkBillOperation): Promise<{
    processed: number;
    successful: number;
    errors: BillingError[];
  }> {
    try {
      const students = await this.getEligibleStudents(operation.criteria, operation.options.billingCycleId);
      let processed = 0;
      let successful = 0;
      const errors: BillingError[] = [];

      for (const student of students) {
        try {
          processed++;
          
          switch (operation.operationType) {
            case 'GENERATE':
              if (operation.options.billingCycleId && operation.options.templateId) {
                const cycle = await this.getBillingCycle(operation.options.billingCycleId);
                const template = await this.getBillTemplate(operation.options.templateId);
                await this.generateStudentBill(student, 'current_term', cycle, template);
                successful++;
              }
              break;
              
            case 'SEND':
              const bills = await this.getStudentBills(student.id);
              for (const bill of bills) {
                if (bill.status === 'DRAFT') {
                  await this.sendBill(bill.id);
                  successful++;
                }
              }
              break;
              
            case 'CANCEL':
              const activeBills = await this.getStudentBills(student.id);
              for (const bill of activeBills) {
                if (['DRAFT', 'SENT'].includes(bill.status)) {
                  await this.updateBillStatus(bill.id, 'CANCELLED');
                  successful++;
                }
              }
              break;
          }
        } catch (error) {
          errors.push({
            studentId: student.id,
            errorType: operation.operationType,
            errorMessage: error.message,
            timestamp: new Date()
          });
        }
      }

      return { processed, successful, errors };
    } catch (error) {
      throw new BadRequestException(`Bulk operation failed: ${error.message}`);
    }
  }

  // Private helper methods
  private validateBillingCycle(cycle: Partial<BillingCycle>): void {
    if (!cycle.name || cycle.name.trim().length === 0) {
      throw new BadRequestException('Billing cycle name is required');
    }

    if (!cycle.frequency) {
      throw new BadRequestException('Billing cycle frequency is required');
    }

    if (cycle.billGenerationDay && (cycle.billGenerationDay < 1 || cycle.billGenerationDay > 31)) {
      throw new BadRequestException('Bill generation day must be between 1 and 31');
    }

    if (cycle.dueDateDays && cycle.dueDateDays < 1) {
      throw new BadRequestException('Due date days must be positive');
    }
  }

  private async getBillingCycle(id: string): Promise<BillingCycle> {
    // Mock implementation
    return {
      id,
      name: 'Fall Semester Billing',
      frequency: 'SEMESTER',
      billGenerationDay: 1,
      dueDate: '+30 days',
      dueDateDays: 30,
      isActive: true,
      applicableTo: {},
      autoGenerate: true,
      reminderSchedule: [
        { daysBeforeDue: 7, reminderType: 'EMAIL', template: 'reminder_7_days', isEnabled: true },
        { daysBeforeDue: 1, reminderType: 'EMAIL', template: 'reminder_1_day', isEnabled: true }
      ],
      lateFeeConfig: {
        isEnabled: true,
        gracePeriodDays: 7,
        feeType: 'FIXED',
        feeAmount: 50
      },
      createdAt: new Date(),
      updatedAt: new Date()
    } as BillingCycle;
  }

  private async getBillTemplate(id: string): Promise<BillTemplate> {
    // Mock implementation
    return {
      id,
      name: 'Standard Bill Template',
      templateType: 'GENERAL',
      headerText: 'University Billing Statement',
      footerText: 'Thank you for your payment',
      paymentInstructions: 'Payment is due within 30 days',
      includeBreakdown: true,
      includeDiscounts: true,
      includePaymentPlan: true,
      customFields: [],
      styling: {
        primaryColor: '#003366',
        secondaryColor: '#0066CC',
        fontFamily: 'Arial',
        fontSize: 12,
        includeUniversityHeader: true
      },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    } as BillTemplate;
  }

  private async getDefaultTemplate(): Promise<BillTemplate> {
    return await this.getBillTemplate('default');
  }

  private async getEligibleStudents(criteria: BillingCriteria, termId: string): Promise<any[]> {
    // Mock implementation - in real scenario, query database
    return [
      {
        id: 'student_1',
        programId: 'BS_CS',
        level: 'UNDERGRADUATE',
        creditHours: 15,
        residencyStatus: 'RESIDENT',
        enrollmentStatus: 'FULL_TIME'
      },
      {
        id: 'student_2',
        programId: 'MS_EE',
        level: 'GRADUATE',
        creditHours: 12,
        residencyStatus: 'NON_RESIDENT',
        enrollmentStatus: 'FULL_TIME'
      }
    ];
  }

  private async simulateBillingRun(
    billingRun: BillingRun,
    billingCycle: BillingCycle,
    template: BillTemplate
  ): Promise<BillingRun> {
    // Simulate the billing run without actually creating bills
    const students = await this.getEligibleStudents(billingRun.criteria, billingRun.termId);
    
    billingRun.summary.totalStudents = students.length;
    billingRun.summary.billsGenerated = students.length;
    billingRun.summary.totalAmount = students.length * 15000; // Estimated amount
    billingRun.summary.completed = students.length;
    billingRun.status = 'COMPLETED';
    
    return billingRun;
  }

  private calculateDueDate(billingCycle: BillingCycle): Date {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + (billingCycle.dueDateDays || 30));
    return dueDate;
  }

  private generateBillNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const timestamp = Date.now();
    return `BILL-${year}${month}-${timestamp}`;
  }

  private async getBillRecord(id: string): Promise<BillRecord> {
    // Mock implementation
    return {
      id,
      billNumber: 'BILL-202501-1234567890',
      studentId: 'student_1',
      termId: 'FALL_2025',
      billingCycleId: 'cycle_1',
      templateId: 'template_1',
      billDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      totalAmount: 15000,
      paidAmount: 0,
      balanceAmount: 15000,
      status: 'DRAFT',
      lineItems: [],
      discounts: [],
      lateFees: [],
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date()
    } as BillRecord;
  }

  private async generateBillDocument(bill: BillRecord): Promise<Buffer> {
    // Mock PDF generation
    return Buffer.from('Mock PDF content');
  }

  private async sendBillEmail(bill: BillRecord, document: Buffer): Promise<void> {
    // Mock email sending
    console.log(`Sending bill ${bill.billNumber} via email to student ${bill.studentId}`);
  }

  private async postBillToPortal(bill: BillRecord): Promise<void> {
    // Mock portal posting
    console.log(`Posting bill ${bill.billNumber} to student portal for ${bill.studentId}`);
  }

  private async updateBillStatus(
    billId: string,
    status: BillRecord['status'],
    additionalData: Record<string, any> = {}
  ): Promise<void> {
    console.log(`Updating bill ${billId} status to ${status}`, additionalData);
  }

  private async updateBill(billId: string, updates: Partial<BillRecord>): Promise<void> {
    console.log(`Updating bill ${billId}`, updates);
  }

  private async scheduleReminders(bill: BillRecord): Promise<void> {
    console.log(`Scheduling reminders for bill ${bill.billNumber}`);
  }

  private async updatePaymentPlanProgress(bill: BillRecord, paymentAmount: number): Promise<void> {
    console.log(`Updating payment plan progress for bill ${bill.billNumber}, payment: ${paymentAmount}`);
  }

  private async sendPaymentConfirmation(
    bill: BillRecord,
    paymentAmount: number,
    paymentReference: string
  ): Promise<void> {
    console.log(`Sending payment confirmation for bill ${bill.billNumber}, amount: ${paymentAmount}, ref: ${paymentReference}`);
  }

  private async getOverdueBills(): Promise<BillRecord[]> {
    // Mock implementation
    return [];
  }

  private async calculateLateFee(bill: BillRecord, config: LateFeeConfiguration): Promise<number> {
    const daysLate = Math.floor((Date.now() - bill.dueDate.getTime()) / (24 * 60 * 60 * 1000));
    
    if (daysLate <= config.gracePeriodDays) {
      return 0;
    }

    if (config.feeType === 'FIXED') {
      return config.feeAmount;
    } else {
      const percentageFee = bill.balanceAmount * (config.feeAmount / 100);
      return config.maxLateFee ? Math.min(percentageFee, config.maxLateFee) : percentageFee;
    }
  }

  private async addLateFee(billId: string, amount: number): Promise<void> {
    console.log(`Adding late fee of ${amount} to bill ${billId}`);
  }

  private async getStudentBills(studentId: string): Promise<BillRecord[]> {
    // Mock implementation
    return [];
  }
}