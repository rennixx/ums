import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';

// Enums
export enum PaymentPlanStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  DEFAULTED = 'defaulted'
}

export enum InstallmentStatus {
  PENDING = 'pending',
  DUE = 'due',
  PAID = 'paid',
  OVERDUE = 'overdue',
  WAIVED = 'waived',
  FAILED = 'failed'
}

export enum PaymentFrequency {
  WEEKLY = 'weekly',
  BIWEEKLY = 'biweekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  SEMESTER = 'semester',
  ANNUAL = 'annual'
}

export enum PlanType {
  TUITION = 'tuition',
  FEES = 'fees',
  HOUSING = 'housing',
  MEAL_PLAN = 'meal_plan',
  CUSTOM = 'custom'
}

export enum InterestType {
  SIMPLE = 'simple',
  COMPOUND = 'compound',
  FLAT_FEE = 'flat_fee',
  NO_INTEREST = 'no_interest'
}

// Interfaces
interface PaymentPlan {
  id: string;
  studentId: string;
  planType: PlanType;
  title: string;
  description: string;
  totalAmount: number;
  downPayment: number;
  remainingBalance: number;
  numberOfInstallments: number;
  paymentFrequency: PaymentFrequency;
  startDate: Date;
  endDate: Date;
  status: PaymentPlanStatus;
  interestRate: number;
  interestType: InterestType;
  setupFee: number;
  lateFeeAmount: number;
  lateFeeGracePeriod: number;
  autoPayEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
  activatedAt?: Date;
  completedAt?: Date;
}

interface Installment {
  id: string;
  paymentPlanId: string;
  sequenceNumber: number;
  amount: number;
  principalAmount: number;
  interestAmount: number;
  feeAmount: number;
  dueDate: Date;
  paidDate?: Date;
  status: InstallmentStatus;
  lateFeeAmount: number;
  remainingBalance: number;
  paymentMethod?: string;
  transactionId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface PaymentPlanTemplate {
  id: string;
  name: string;
  description: string;
  planType: PlanType;
  defaultInstallments: number;
  defaultFrequency: PaymentFrequency;
  interestRate: number;
  interestType: InterestType;
  setupFee: number;
  lateFeeAmount: number;
  lateFeeGracePeriod: number;
  minimumDownPayment: number;
  maximumAmount: number;
  requiresApproval: boolean;
  isActive: boolean;
  eligibilityCriteria: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

interface PaymentSchedule {
  installments: Installment[];
  totalAmount: number;
  totalPrincipal: number;
  totalInterest: number;
  totalFees: number;
  firstDueDate: Date;
  lastDueDate: Date;
  monthlyPayment: number;
}

interface PlanCalculation {
  totalAmount: number;
  downPayment: number;
  financedAmount: number;
  numberOfInstallments: number;
  installmentAmount: number;
  totalInterest: number;
  totalFees: number;
  totalPayable: number;
  effectiveAPR: number;
  schedule: PaymentSchedule;
}

interface AutoPaySetup {
  id: string;
  paymentPlanId: string;
  paymentMethodId: string;
  isEnabled: boolean;
  daysBefore: number;
  maxRetries: number;
  retryInterval: number;
  emailNotification: boolean;
  smsNotification: boolean;
  lastProcessedDate?: Date;
  nextProcessDate?: Date;
  failureCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface PlanModification {
  id: string;
  paymentPlanId: string;
  modificationType: 'deferment' | 'reduction' | 'extension' | 'interest_adjustment';
  requestedBy: string;
  approvedBy?: string;
  requestDate: Date;
  approvalDate?: Date;
  effectiveDate: Date;
  originalValue: any;
  newValue: any;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  documents: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface PlanAnalytics {
  totalPlans: number;
  activePlans: number;
  completedPlans: number;
  defaultedPlans: number;
  totalValue: number;
  averageAmount: number;
  collectionRate: number;
  onTimePaymentRate: number;
  averageDaysLate: number;
  popularFrequency: PaymentFrequency;
  riskDistribution: Record<string, number>;
}

@Injectable()
export class PaymentPlansService {

  // Payment Plan Management
  async createPaymentPlan(planData: {
    studentId: string;
    planType: PlanType;
    title: string;
    description?: string;
    totalAmount: number;
    downPayment: number;
    numberOfInstallments: number;
    paymentFrequency: PaymentFrequency;
    startDate: Date;
    interestRate?: number;
    interestType?: InterestType;
    setupFee?: number;
    autoPayEnabled?: boolean;
  }): Promise<PaymentPlan> {
    try {
      // Validate plan data
      await this.validatePlanData(planData);

      // Calculate payment schedule
      const calculation = await this.calculatePaymentPlan(planData);

      // Create payment plan
      const paymentPlan: PaymentPlan = {
        id: this.generateId('plan'),
        studentId: planData.studentId,
        planType: planData.planType,
        title: planData.title,
        description: planData.description || '',
        totalAmount: planData.totalAmount,
        downPayment: planData.downPayment,
        remainingBalance: planData.totalAmount - planData.downPayment,
        numberOfInstallments: planData.numberOfInstallments,
        paymentFrequency: planData.paymentFrequency,
        startDate: planData.startDate,
        endDate: calculation.schedule.lastDueDate,
        status: PaymentPlanStatus.ACTIVE,
        interestRate: planData.interestRate || 0,
        interestType: planData.interestType || InterestType.NO_INTEREST,
        setupFee: planData.setupFee || 0,
        lateFeeAmount: 25.00, // Default late fee
        lateFeeGracePeriod: 5, // 5 days grace period
        autoPayEnabled: planData.autoPayEnabled || false,
        createdAt: new Date(),
        updatedAt: new Date(),
        activatedAt: new Date()
      };

      // Create installments
      await this.createInstallments(paymentPlan.id, calculation.schedule);

      return paymentPlan;
    } catch (error) {
      throw new BadRequestException(`Failed to create payment plan: ${error.message}`);
    }
  }

  async getPaymentPlan(planId: string): Promise<PaymentPlan> {
    try {
      // Mock implementation - would fetch from database
      return {
        id: planId,
        studentId: 'stu_001',
        planType: PlanType.TUITION,
        title: 'Spring 2025 Tuition Payment Plan',
        description: 'Monthly payment plan for spring semester tuition',
        totalAmount: 15000,
        downPayment: 3000,
        remainingBalance: 12000,
        numberOfInstallments: 4,
        paymentFrequency: PaymentFrequency.MONTHLY,
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-05-01'),
        status: PaymentPlanStatus.ACTIVE,
        interestRate: 3.5,
        interestType: InterestType.SIMPLE,
        setupFee: 50,
        lateFeeAmount: 25,
        lateFeeGracePeriod: 5,
        autoPayEnabled: true,
        createdAt: new Date('2024-12-01'),
        updatedAt: new Date(),
        activatedAt: new Date('2024-12-01')
      };
    } catch (error) {
      throw new NotFoundException(`Payment plan not found: ${error.message}`);
    }
  }

  async updatePaymentPlan(planId: string, updates: Partial<PaymentPlan>): Promise<PaymentPlan> {
    try {
      const existingPlan = await this.getPaymentPlan(planId);
      
      // Validate updates
      if (updates.status && updates.status !== existingPlan.status) {
        await this.validateStatusChange(existingPlan.status, updates.status);
      }

      // Update plan
      const updatedPlan = {
        ...existingPlan,
        ...updates,
        updatedAt: new Date()
      };

      // Handle status-specific logic
      if (updates.status === PaymentPlanStatus.COMPLETED) {
        updatedPlan.completedAt = new Date();
      }

      return updatedPlan;
    } catch (error) {
      throw new BadRequestException(`Failed to update payment plan: ${error.message}`);
    }
  }

  async cancelPaymentPlan(planId: string, reason: string): Promise<PaymentPlan> {
    try {
      const plan = await this.getPaymentPlan(planId);
      
      if (plan.status === PaymentPlanStatus.COMPLETED) {
        throw new ConflictException('Cannot cancel a completed payment plan');
      }

      // Cancel all pending installments
      await this.cancelPendingInstallments(planId, reason);

      return await this.updatePaymentPlan(planId, {
        status: PaymentPlanStatus.CANCELLED,
        updatedAt: new Date()
      });
    } catch (error) {
      throw new BadRequestException(`Failed to cancel payment plan: ${error.message}`);
    }
  }

  // Installment Management
  async getInstallments(planId: string): Promise<Installment[]> {
    try {
      // Mock implementation
      return [
        {
          id: 'inst_001',
          paymentPlanId: planId,
          sequenceNumber: 1,
          amount: 3000,
          principalAmount: 2950,
          interestAmount: 50,
          feeAmount: 0,
          dueDate: new Date('2025-02-01'),
          status: InstallmentStatus.PAID,
          paidDate: new Date('2025-01-28'),
          lateFeeAmount: 0,
          remainingBalance: 9000,
          paymentMethod: 'Credit Card',
          transactionId: 'txn_001',
          createdAt: new Date('2024-12-01'),
          updatedAt: new Date('2025-01-28')
        },
        {
          id: 'inst_002',
          paymentPlanId: planId,
          sequenceNumber: 2,
          amount: 3000,
          principalAmount: 2955,
          interestAmount: 45,
          feeAmount: 0,
          dueDate: new Date('2025-03-01'),
          status: InstallmentStatus.DUE,
          lateFeeAmount: 0,
          remainingBalance: 6000,
          createdAt: new Date('2024-12-01'),
          updatedAt: new Date('2024-12-01')
        }
      ];
    } catch (error) {
      throw new BadRequestException(`Failed to get installments: ${error.message}`);
    }
  }

  async processInstallmentPayment(installmentId: string, paymentData: {
    amount: number;
    paymentMethod: string;
    transactionId?: string;
    notes?: string;
  }): Promise<Installment> {
    try {
      const installment = await this.getInstallment(installmentId);
      
      if (installment.status === InstallmentStatus.PAID) {
        throw new ConflictException('Installment already paid');
      }

      // Validate payment amount
      const totalDue = installment.amount + installment.lateFeeAmount;
      if (paymentData.amount < totalDue) {
        throw new BadRequestException(`Insufficient payment amount. Due: $${totalDue}, Paid: $${paymentData.amount}`);
      }

      // Update installment
      const updatedInstallment = {
        ...installment,
        status: InstallmentStatus.PAID,
        paidDate: new Date(),
        paymentMethod: paymentData.paymentMethod,
        transactionId: paymentData.transactionId,
        notes: paymentData.notes,
        updatedAt: new Date()
      };

      // Update payment plan progress
      await this.updatePlanProgress(installment.paymentPlanId);

      return updatedInstallment;
    } catch (error) {
      throw new BadRequestException(`Failed to process installment payment: ${error.message}`);
    }
  }

  async applyLateFee(installmentId: string): Promise<Installment> {
    try {
      const installment = await this.getInstallment(installmentId);
      const plan = await this.getPaymentPlan(installment.paymentPlanId);

      if (installment.status === InstallmentStatus.PAID) {
        throw new ConflictException('Cannot apply late fee to paid installment');
      }

      const daysPastDue = this.calculateDaysPastDue(installment.dueDate);
      if (daysPastDue <= plan.lateFeeGracePeriod) {
        throw new BadRequestException('Still within grace period');
      }

      return {
        ...installment,
        lateFeeAmount: plan.lateFeeAmount,
        status: InstallmentStatus.OVERDUE,
        updatedAt: new Date()
      };
    } catch (error) {
      throw new BadRequestException(`Failed to apply late fee: ${error.message}`);
    }
  }

  // Payment Plan Templates
  async createPlanTemplate(templateData: {
    name: string;
    description: string;
    planType: PlanType;
    defaultInstallments: number;
    defaultFrequency: PaymentFrequency;
    interestRate: number;
    interestType: InterestType;
    setupFee: number;
    lateFeeAmount: number;
    minimumDownPayment: number;
    maximumAmount: number;
    requiresApproval: boolean;
    eligibilityCriteria?: Record<string, any>;
  }): Promise<PaymentPlanTemplate> {
    try {
      const template: PaymentPlanTemplate = {
        id: this.generateId('template'),
        name: templateData.name,
        description: templateData.description,
        planType: templateData.planType,
        defaultInstallments: templateData.defaultInstallments,
        defaultFrequency: templateData.defaultFrequency,
        interestRate: templateData.interestRate,
        interestType: templateData.interestType,
        setupFee: templateData.setupFee,
        lateFeeAmount: templateData.lateFeeAmount,
        lateFeeGracePeriod: 5,
        minimumDownPayment: templateData.minimumDownPayment,
        maximumAmount: templateData.maximumAmount,
        requiresApproval: templateData.requiresApproval,
        isActive: true,
        eligibilityCriteria: templateData.eligibilityCriteria || {},
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return template;
    } catch (error) {
      throw new BadRequestException(`Failed to create plan template: ${error.message}`);
    }
  }

  async getPlanTemplates(planType?: PlanType): Promise<PaymentPlanTemplate[]> {
    try {
      // Mock implementation
      const templates: PaymentPlanTemplate[] = [
        {
          id: 'template_001',
          name: 'Standard Tuition Plan',
          description: 'Monthly payment plan for tuition',
          planType: PlanType.TUITION,
          defaultInstallments: 4,
          defaultFrequency: PaymentFrequency.MONTHLY,
          interestRate: 3.5,
          interestType: InterestType.SIMPLE,
          setupFee: 50,
          lateFeeAmount: 25,
          lateFeeGracePeriod: 5,
          minimumDownPayment: 1000,
          maximumAmount: 50000,
          requiresApproval: false,
          isActive: true,
          eligibilityCriteria: { minGPA: 2.0 },
          createdAt: new Date('2024-08-01'),
          updatedAt: new Date('2024-08-01')
        }
      ];

      return planType ? templates.filter(t => t.planType === planType) : templates;
    } catch (error) {
      throw new BadRequestException(`Failed to get plan templates: ${error.message}`);
    }
  }

  // Auto-Pay Management
  async setupAutoPay(autoPayData: {
    paymentPlanId: string;
    paymentMethodId: string;
    daysBefore: number;
    emailNotification: boolean;
    smsNotification: boolean;
  }): Promise<AutoPaySetup> {
    try {
      const plan = await this.getPaymentPlan(autoPayData.paymentPlanId);
      
      if (plan.status !== PaymentPlanStatus.ACTIVE) {
        throw new ConflictException('Can only setup auto-pay for active plans');
      }

      const autoPaySetup: AutoPaySetup = {
        id: this.generateId('autopay'),
        paymentPlanId: autoPayData.paymentPlanId,
        paymentMethodId: autoPayData.paymentMethodId,
        isEnabled: true,
        daysBefore: autoPayData.daysBefore,
        maxRetries: 3,
        retryInterval: 24, // hours
        emailNotification: autoPayData.emailNotification,
        smsNotification: autoPayData.smsNotification,
        nextProcessDate: this.calculateNextProcessDate(autoPayData.paymentPlanId, autoPayData.daysBefore),
        failureCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return autoPaySetup;
    } catch (error) {
      throw new BadRequestException(`Failed to setup auto-pay: ${error.message}`);
    }
  }

  async processAutoPay(autoPayId: string): Promise<{
    success: boolean;
    transactionId?: string;
    errorMessage?: string;
    nextRetry?: Date;
  }> {
    try {
      // Mock implementation
      const success = Math.random() > 0.1; // 90% success rate

      if (success) {
        return {
          success: true,
          transactionId: this.generateId('txn')
        };
      } else {
        return {
          success: false,
          errorMessage: 'Insufficient funds',
          nextRetry: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
        };
      }
    } catch (error) {
      throw new BadRequestException(`Failed to process auto-pay: ${error.message}`);
    }
  }

  // Plan Modifications
  async requestPlanModification(modificationData: {
    paymentPlanId: string;
    modificationType: 'deferment' | 'reduction' | 'extension' | 'interest_adjustment';
    requestedBy: string;
    reason: string;
    newValue: any;
    documents?: string[];
  }): Promise<PlanModification> {
    try {
      const plan = await this.getPaymentPlan(modificationData.paymentPlanId);
      
      const modification: PlanModification = {
        id: this.generateId('mod'),
        paymentPlanId: modificationData.paymentPlanId,
        modificationType: modificationData.modificationType,
        requestedBy: modificationData.requestedBy,
        requestDate: new Date(),
        effectiveDate: new Date(),
        originalValue: this.getOriginalValue(plan, modificationData.modificationType),
        newValue: modificationData.newValue,
        reason: modificationData.reason,
        status: 'pending',
        documents: modificationData.documents || [],
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return modification;
    } catch (error) {
      throw new BadRequestException(`Failed to request plan modification: ${error.message}`);
    }
  }

  async approvePlanModification(modificationId: string, approvedBy: string): Promise<PlanModification> {
    try {
      // Mock implementation - would update database
      return {
        id: modificationId,
        paymentPlanId: 'plan_001',
        modificationType: 'deferment',
        requestedBy: 'stu_001',
        approvedBy: approvedBy,
        requestDate: new Date('2025-01-10'),
        approvalDate: new Date(),
        effectiveDate: new Date(),
        originalValue: new Date('2025-02-01'),
        newValue: new Date('2025-03-01'),
        reason: 'Financial hardship',
        status: 'approved',
        documents: [],
        createdAt: new Date('2025-01-10'),
        updatedAt: new Date()
      };
    } catch (error) {
      throw new BadRequestException(`Failed to approve plan modification: ${error.message}`);
    }
  }

  // Payment Plan Calculations
  async calculatePaymentPlan(planData: {
    totalAmount: number;
    downPayment: number;
    numberOfInstallments: number;
    paymentFrequency: PaymentFrequency;
    startDate: Date;
    interestRate?: number;
    interestType?: InterestType;
    setupFee?: number;
  }): Promise<PlanCalculation> {
    try {
      const financedAmount = planData.totalAmount - planData.downPayment;
      const interestRate = planData.interestRate || 0;
      const setupFee = planData.setupFee || 0;

      let totalInterest = 0;
      let installmentAmount = 0;

      if (interestRate > 0) {
        if (planData.interestType === InterestType.SIMPLE) {
          totalInterest = (financedAmount * interestRate / 100) * (planData.numberOfInstallments / 12);
          installmentAmount = (financedAmount + totalInterest) / planData.numberOfInstallments;
        } else if (planData.interestType === InterestType.COMPOUND) {
          const monthlyRate = interestRate / 100 / 12;
          installmentAmount = financedAmount * (monthlyRate * Math.pow(1 + monthlyRate, planData.numberOfInstallments)) / 
                            (Math.pow(1 + monthlyRate, planData.numberOfInstallments) - 1);
          totalInterest = (installmentAmount * planData.numberOfInstallments) - financedAmount;
        }
      } else {
        installmentAmount = financedAmount / planData.numberOfInstallments;
      }

      const schedule = await this.generatePaymentSchedule(
        planData.startDate,
        installmentAmount,
        planData.numberOfInstallments,
        planData.paymentFrequency,
        interestRate,
        financedAmount
      );

      const totalPayable = planData.downPayment + (installmentAmount * planData.numberOfInstallments) + setupFee;
      const effectiveAPR = totalInterest > 0 ? (totalInterest / financedAmount) * (365 / this.getDurationInDays(planData.startDate, schedule.lastDueDate)) * 100 : 0;

      return {
        totalAmount: planData.totalAmount,
        downPayment: planData.downPayment,
        financedAmount,
        numberOfInstallments: planData.numberOfInstallments,
        installmentAmount,
        totalInterest,
        totalFees: setupFee,
        totalPayable,
        effectiveAPR,
        schedule
      };
    } catch (error) {
      throw new BadRequestException(`Failed to calculate payment plan: ${error.message}`);
    }
  }

  // Analytics and Reporting
  async getPlanAnalytics(filter?: {
    startDate?: Date;
    endDate?: Date;
    planType?: PlanType;
    status?: PaymentPlanStatus;
  }): Promise<PlanAnalytics> {
    try {
      // Mock implementation
      return {
        totalPlans: 150,
        activePlans: 120,
        completedPlans: 25,
        defaultedPlans: 5,
        totalValue: 2250000,
        averageAmount: 15000,
        collectionRate: 94.5,
        onTimePaymentRate: 87.3,
        averageDaysLate: 3.2,
        popularFrequency: PaymentFrequency.MONTHLY,
        riskDistribution: {
          'Low Risk': 60,
          'Medium Risk': 30,
          'High Risk': 10
        }
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get plan analytics: ${error.message}`);
    }
  }

  async getStudentPaymentPlans(studentId: string): Promise<PaymentPlan[]> {
    try {
      // Mock implementation
      return [
        {
          id: 'plan_001',
          studentId: studentId,
          planType: PlanType.TUITION,
          title: 'Spring 2025 Tuition Payment Plan',
          description: 'Monthly payment plan for spring semester tuition',
          totalAmount: 15000,
          downPayment: 3000,
          remainingBalance: 6000,
          numberOfInstallments: 4,
          paymentFrequency: PaymentFrequency.MONTHLY,
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-05-01'),
          status: PaymentPlanStatus.ACTIVE,
          interestRate: 3.5,
          interestType: InterestType.SIMPLE,
          setupFee: 50,
          lateFeeAmount: 25,
          lateFeeGracePeriod: 5,
          autoPayEnabled: true,
          createdAt: new Date('2024-12-01'),
          updatedAt: new Date(),
          activatedAt: new Date('2024-12-01')
        }
      ];
    } catch (error) {
      throw new BadRequestException(`Failed to get student payment plans: ${error.message}`);
    }
  }

  // Private helper methods
  private async validatePlanData(planData: any): Promise<void> {
    if (planData.downPayment >= planData.totalAmount) {
      throw new BadRequestException('Down payment cannot be greater than or equal to total amount');
    }

    if (planData.numberOfInstallments <= 0) {
      throw new BadRequestException('Number of installments must be greater than 0');
    }

    if (planData.totalAmount <= 0) {
      throw new BadRequestException('Total amount must be greater than 0');
    }
  }

  private async validateStatusChange(currentStatus: PaymentPlanStatus, newStatus: PaymentPlanStatus): Promise<void> {
    const validTransitions: Record<PaymentPlanStatus, PaymentPlanStatus[]> = {
      [PaymentPlanStatus.ACTIVE]: [PaymentPlanStatus.PAUSED, PaymentPlanStatus.COMPLETED, PaymentPlanStatus.CANCELLED, PaymentPlanStatus.DEFAULTED],
      [PaymentPlanStatus.PAUSED]: [PaymentPlanStatus.ACTIVE, PaymentPlanStatus.CANCELLED],
      [PaymentPlanStatus.COMPLETED]: [],
      [PaymentPlanStatus.CANCELLED]: [],
      [PaymentPlanStatus.DEFAULTED]: [PaymentPlanStatus.ACTIVE]
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new BadRequestException(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }
  }

  private async createInstallments(planId: string, schedule: PaymentSchedule): Promise<void> {
    // Implementation would create installment records in database
  }

  private async cancelPendingInstallments(planId: string, reason: string): Promise<void> {
    // Implementation would update installment statuses
  }

  private async getInstallment(installmentId: string): Promise<Installment> {
    // Mock implementation
    return {
      id: installmentId,
      paymentPlanId: 'plan_001',
      sequenceNumber: 1,
      amount: 3000,
      principalAmount: 2950,
      interestAmount: 50,
      feeAmount: 0,
      dueDate: new Date('2025-02-01'),
      status: InstallmentStatus.DUE,
      lateFeeAmount: 0,
      remainingBalance: 9000,
      createdAt: new Date('2024-12-01'),
      updatedAt: new Date('2024-12-01')
    };
  }

  private async updatePlanProgress(planId: string): Promise<void> {
    // Implementation would update plan progress and status
  }

  private calculateDaysPastDue(dueDate: Date): number {
    const today = new Date();
    const diffTime = today.getTime() - dueDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private calculateNextProcessDate(planId: string, daysBefore: number): Date {
    // Mock implementation - would calculate based on next due date
    const nextDue = new Date();
    nextDue.setDate(nextDue.getDate() + 30 - daysBefore);
    return nextDue;
  }

  private getOriginalValue(plan: PaymentPlan, modificationType: string): any {
    switch (modificationType) {
      case 'deferment':
        return plan.startDate;
      case 'reduction':
        return plan.totalAmount;
      case 'extension':
        return plan.endDate;
      case 'interest_adjustment':
        return plan.interestRate;
      default:
        return null;
    }
  }

  private async generatePaymentSchedule(
    startDate: Date,
    installmentAmount: number,
    numberOfInstallments: number,
    frequency: PaymentFrequency,
    interestRate: number,
    remainingPrincipal: number
  ): Promise<PaymentSchedule> {
    const installments: Installment[] = [];
    let currentDate = new Date(startDate);
    let balance = remainingPrincipal;

    for (let i = 1; i <= numberOfInstallments; i++) {
      currentDate = this.addPeriod(currentDate, frequency);
      
      let interestAmount = 0;
      if (interestRate > 0) {
        interestAmount = (balance * interestRate / 100) / this.getPeriodsPerYear(frequency);
      }

      const principalAmount = installmentAmount - interestAmount;
      balance -= principalAmount;

      installments.push({
        id: this.generateId('inst'),
        paymentPlanId: '', // Will be set when plan is created
        sequenceNumber: i,
        amount: installmentAmount,
        principalAmount,
        interestAmount,
        feeAmount: 0,
        dueDate: new Date(currentDate),
        status: InstallmentStatus.PENDING,
        lateFeeAmount: 0,
        remainingBalance: Math.max(0, balance),
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    return {
      installments,
      totalAmount: installmentAmount * numberOfInstallments,
      totalPrincipal: remainingPrincipal,
      totalInterest: installments.reduce((sum, inst) => sum + inst.interestAmount, 0),
      totalFees: 0,
      firstDueDate: installments[0].dueDate,
      lastDueDate: installments[installments.length - 1].dueDate,
      monthlyPayment: installmentAmount
    };
  }

  private addPeriod(date: Date, frequency: PaymentFrequency): Date {
    const newDate = new Date(date);
    
    switch (frequency) {
      case PaymentFrequency.WEEKLY:
        newDate.setDate(newDate.getDate() + 7);
        break;
      case PaymentFrequency.BIWEEKLY:
        newDate.setDate(newDate.getDate() + 14);
        break;
      case PaymentFrequency.MONTHLY:
        newDate.setMonth(newDate.getMonth() + 1);
        break;
      case PaymentFrequency.QUARTERLY:
        newDate.setMonth(newDate.getMonth() + 3);
        break;
      case PaymentFrequency.SEMESTER:
        newDate.setMonth(newDate.getMonth() + 4);
        break;
      case PaymentFrequency.ANNUAL:
        newDate.setFullYear(newDate.getFullYear() + 1);
        break;
    }
    
    return newDate;
  }

  private getPeriodsPerYear(frequency: PaymentFrequency): number {
    switch (frequency) {
      case PaymentFrequency.WEEKLY: return 52;
      case PaymentFrequency.BIWEEKLY: return 26;
      case PaymentFrequency.MONTHLY: return 12;
      case PaymentFrequency.QUARTERLY: return 4;
      case PaymentFrequency.SEMESTER: return 3;
      case PaymentFrequency.ANNUAL: return 1;
      default: return 12;
    }
  }

  private getDurationInDays(startDate: Date, endDate: Date): number {
    const diffTime = endDate.getTime() - startDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}