import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

// Interfaces for fee structure management
interface FeeStructureConfig {
  id: string;
  name: string;
  description?: string;
  type: 'TUITION' | 'COURSE_FEE' | 'DORMITORY' | 'MEAL_PLAN' | 'TECHNOLOGY' | 'LABORATORY' | 'LIBRARY' | 'ACTIVITY' | 'PARKING' | 'HEALTH' | 'OTHER';
  category: 'ACADEMIC' | 'HOUSING' | 'DINING' | 'SERVICES' | 'ACTIVITIES';
  amount: number;
  currency: string;
  isRequired: boolean;
  isRefundable: boolean;
  applicableTo: FeeApplicability;
  effectiveDate: Date;
  expirationDate?: Date;
  calculationMethod: 'FIXED' | 'PER_CREDIT' | 'PERCENTAGE' | 'TIERED';
  tierStructure?: FeeTier[];
  discounts?: FeeDiscount[];
  paymentSchedule: PaymentScheduleConfig;
  metadata?: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface FeeApplicability {
  programs?: string[];
  degrees?: string[];
  levels?: string[];
  residencyStatus?: string[];
  enrollmentStatus?: string[];
  terms?: string[];
  campuses?: string[];
  customCriteria?: Record<string, any>;
}

interface FeeTier {
  minValue: number;
  maxValue?: number;
  amount: number;
  description?: string;
}

interface FeeDiscount {
  id: string;
  name: string;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT';
  value: number;
  conditions: Record<string, any>;
  maxApplications?: number;
  isStackable: boolean;
}

interface PaymentScheduleConfig {
  type: 'IMMEDIATE' | 'DEFERRED' | 'INSTALLMENTS';
  dueDate?: Date;
  installments?: InstallmentConfig[];
  lateFeePolicy?: LateFeePolicy;
}

interface InstallmentConfig {
  sequence: number;
  percentage: number;
  dueDate: Date;
  description?: string;
}

interface LateFeePolicy {
  isEnabled: boolean;
  gracePeriod: number; // days (fixed typo)
  feeType: 'FIXED' | 'PERCENTAGE';
  feeAmount: number;
  maxLateFee?: number;
  compoundingInterval?: number; // days
}

interface FeeCalculationResult {
  totalAmount: number;
  baseAmount: number;
  discountAmount: number;
  breakdown: FeeBreakdownItem[];
  applicableDiscounts: AppliedDiscount[];
  paymentSchedule: PaymentInstallment[];
  dueDate: Date;
  currency: string;
}

interface FeeBreakdownItem {
  feeId: string;
  name: string;
  type: string;
  baseAmount: number;
  calculatedAmount: number;
  units?: number;
  rate?: number;
  description?: string;
}

interface AppliedDiscount {
  discountId: string;
  name: string;
  type: string;
  value: number;
  discountAmount: number;
  appliedTo: string[];
}

interface PaymentInstallment {
  sequence: number;
  amount: number;
  dueDate: Date;
  description: string;
  isPaid: boolean;
  paidAmount?: number;
  paidDate?: Date;
  lateFee?: number;
}

interface StudentFeeAssessment {
  studentId: string;
  termId: string;
  assessmentDate: Date;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  fees: AssessedFee[];
  paymentPlan?: PaymentPlanDetails;
  status: 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  dueDate: Date;
  notes?: string;
}

interface AssessedFee {
  feeStructureId: string;
  name: string;
  amount: number;
  discountAmount: number;
  netAmount: number;
  isPaid: boolean;
  paidAmount: number;
  dueDate: Date;
}

interface PaymentPlanDetails {
  planId: string;
  installments: PaymentInstallment[];
  setupFee?: number;
  interestRate?: number;
}

interface BulkFeeUpdate {
  feeStructureIds: string[];
  updateType: 'AMOUNT' | 'SCHEDULE' | 'APPLICABILITY' | 'STATUS';
  updateData: Record<string, any>;
  effectiveDate: Date;
  reason: string;
}

interface FeeStructureTemplate {
  name: string;
  description: string;
  category: string;
  feeStructures: Partial<FeeStructureConfig>[];
  variables: Record<string, any>;
}

@Injectable()
export class FeeStructureService {
  constructor(private readonly prisma: PrismaService) {}

  // Create new fee structure
  async createFeeStructure(config: Partial<FeeStructureConfig>): Promise<FeeStructureConfig> {
    try {
      // Validate configuration
      this.validateFeeStructureConfig(config);

      // Check for conflicts
      await this.checkFeeStructureConflicts(config);

      const feeStructure = {
        name: config.name,
        description: config.description,
        type: config.type,
        category: config.category,
        amount: config.amount,
        currency: config.currency || 'USD',
        isRequired: config.isRequired ?? true,
        isRefundable: config.isRefundable ?? false,
        applicableTo: JSON.stringify(config.applicableTo || {}),
        effectiveDate: config.effectiveDate || new Date(),
        expirationDate: config.expirationDate,
        calculationMethod: config.calculationMethod || 'FIXED',
        tierStructure: JSON.stringify(config.tierStructure || []),
        discounts: JSON.stringify(config.discounts || []),
        paymentSchedule: JSON.stringify(config.paymentSchedule || { type: 'IMMEDIATE' }),
        metadata: JSON.stringify(config.metadata || {}),
        isActive: config.isActive ?? true
      };

      // Mock creation for compilation
      const created = {
        id: `fee_${Date.now()}`,
        ...feeStructure,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return {
        ...created,
        applicableTo: JSON.parse(created.applicableTo),
        tierStructure: JSON.parse(created.tierStructure),
        discounts: JSON.parse(created.discounts),
        paymentSchedule: JSON.parse(created.paymentSchedule),
        metadata: JSON.parse(created.metadata)
      } as FeeStructureConfig;
    } catch (error) {
      throw new BadRequestException(`Failed to create fee structure: ${error.message}`);
    }
  }

  // Get all fee structures with filtering
  async getFeeStructures(filters: {
    type?: string;
    category?: string;
    isActive?: boolean;
    effectiveDate?: Date;
    programId?: string;
    termId?: string;
  } = {}): Promise<FeeStructureConfig[]> {
    try {
      // Mock filtering logic
      const mockFeeStructures: FeeStructureConfig[] = [
        {
          id: 'fee_tuition_undergraduate',
          name: 'Undergraduate Tuition',
          description: 'Per-semester tuition for undergraduate programs',
          type: 'TUITION',
          category: 'ACADEMIC',
          amount: 15000,
          currency: 'USD',
          isRequired: true,
          isRefundable: false,
          applicableTo: {
            levels: ['UNDERGRADUATE'],
            programs: ['BS', 'BA'],
            residencyStatus: ['RESIDENT', 'NON_RESIDENT']
          },
          effectiveDate: new Date('2025-01-01'),
          calculationMethod: 'FIXED',
          paymentSchedule: {
            type: 'INSTALLMENTS',
            installments: [
              { sequence: 1, percentage: 50, dueDate: new Date('2025-01-15'), description: 'First Payment' },
              { sequence: 2, percentage: 50, dueDate: new Date('2025-03-15'), description: 'Second Payment' }
            ]
          },
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'fee_technology',
          name: 'Technology Fee',
          description: 'Technology infrastructure and support fee',
          type: 'TECHNOLOGY',
          category: 'SERVICES',
          amount: 250,
          currency: 'USD',
          isRequired: true,
          isRefundable: false,
          applicableTo: {
            levels: ['UNDERGRADUATE', 'GRADUATE'],
            terms: ['FALL', 'SPRING', 'SUMMER']
          },
          effectiveDate: new Date('2025-01-01'),
          calculationMethod: 'FIXED',
          paymentSchedule: { type: 'IMMEDIATE' },
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Apply filters
      let filtered = mockFeeStructures;

      if (filters.type) {
        filtered = filtered.filter(fee => fee.type === filters.type);
      }

      if (filters.category) {
        filtered = filtered.filter(fee => fee.category === filters.category);
      }

      if (filters.isActive !== undefined) {
        filtered = filtered.filter(fee => fee.isActive === filters.isActive);
      }

      return filtered;
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve fee structures: ${error.message}`);
    }
  }

  // Get specific fee structure
  async getFeeStructure(id: string): Promise<FeeStructureConfig> {
    try {
      const feeStructures = await this.getFeeStructures();
      const feeStructure = feeStructures.find(fee => fee.id === id);

      if (!feeStructure) {
        throw new NotFoundException(`Fee structure with ID ${id} not found`);
      }

      return feeStructure;
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new BadRequestException(`Failed to retrieve fee structure: ${error.message}`);
    }
  }

  // Update fee structure
  async updateFeeStructure(id: string, updates: Partial<FeeStructureConfig>): Promise<FeeStructureConfig> {
    try {
      const existing = await this.getFeeStructure(id);

      // Validate updates
      if (updates.amount !== undefined && updates.amount < 0) {
        throw new BadRequestException('Fee amount cannot be negative');
      }

      if (updates.effectiveDate && updates.expirationDate) {
        if (updates.effectiveDate >= updates.expirationDate) {
          throw new BadRequestException('Effective date must be before expiration date');
        }
      }

      // Mock update
      const updated = {
        ...existing,
        ...updates,
        updatedAt: new Date()
      };

      return updated;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new BadRequestException(`Failed to update fee structure: ${error.message}`);
    }
  }

  // Delete/deactivate fee structure
  async deleteFeeStructure(id: string, softDelete: boolean = true): Promise<void> {
    try {
      const existing = await this.getFeeStructure(id);

      // Check if fee structure is in use
      const isInUse = await this.isFeeStructureInUse(id);
      if (isInUse && !softDelete) {
        throw new ConflictException('Cannot delete fee structure that is currently in use');
      }

      if (softDelete) {
        await this.updateFeeStructure(id, { isActive: false });
      } else {
        // Mock hard delete
        console.log(`Fee structure ${id} deleted`);
      }
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ConflictException) throw error;
      throw new BadRequestException(`Failed to delete fee structure: ${error.message}`);
    }
  }

  // Calculate fees for a student
  async calculateStudentFees(
    studentId: string,
    termId: string,
    enrollmentData: {
      programId: string;
      level: string;
      creditHours: number;
      residencyStatus: string;
      enrollmentStatus: string;
      housingSelection?: string;
      mealPlanSelection?: string;
    }
  ): Promise<FeeCalculationResult> {
    try {
      // Get applicable fee structures
      const applicableFees = await this.getApplicableFeeStructures(enrollmentData, termId);

      let totalAmount = 0;
      let discountAmount = 0;
      const breakdown: FeeBreakdownItem[] = [];
      const appliedDiscounts: AppliedDiscount[] = [];

      // Calculate each fee
      for (const feeStructure of applicableFees) {
        const feeResult = await this.calculateIndividualFee(feeStructure, enrollmentData);
        
        totalAmount += feeResult.calculatedAmount;
        discountAmount += feeResult.discountAmount || 0;

        breakdown.push({
          feeId: feeStructure.id,
          name: feeStructure.name,
          type: feeStructure.type,
          baseAmount: feeResult.baseAmount,
          calculatedAmount: feeResult.calculatedAmount,
          units: feeResult.units,
          rate: feeResult.rate,
          description: feeStructure.description
        });

        if (feeResult.appliedDiscounts) {
          appliedDiscounts.push(...feeResult.appliedDiscounts);
        }
      }

      // Generate payment schedule
      const paymentSchedule = this.generatePaymentSchedule(applicableFees, totalAmount);

      return {
        totalAmount,
        baseAmount: totalAmount + discountAmount,
        discountAmount,
        breakdown,
        applicableDiscounts: appliedDiscounts,
        paymentSchedule,
        dueDate: this.calculateDueDate(applicableFees),
        currency: 'USD'
      };
    } catch (error) {
      throw new BadRequestException(`Failed to calculate student fees: ${error.message}`);
    }
  }

  // Assess fees for a student (create billing record)
  async assessStudentFees(
    studentId: string,
    termId: string,
    feeCalculation: FeeCalculationResult,
    paymentPlanId?: string
  ): Promise<StudentFeeAssessment> {
    try {
      const assessment: StudentFeeAssessment = {
        studentId,
        termId,
        assessmentDate: new Date(),
        totalAmount: feeCalculation.totalAmount,
        paidAmount: 0,
        balanceAmount: feeCalculation.totalAmount,
        fees: feeCalculation.breakdown.map(item => ({
          feeStructureId: item.feeId,
          name: item.name,
          amount: item.calculatedAmount,
          discountAmount: 0,
          netAmount: item.calculatedAmount,
          isPaid: false,
          paidAmount: 0,
          dueDate: feeCalculation.dueDate
        })),
        status: 'PENDING',
        dueDate: feeCalculation.dueDate
      };

      if (paymentPlanId) {
        assessment.paymentPlan = await this.getPaymentPlanDetails(paymentPlanId);
      }

      // Mock save
      console.log(`Fee assessment created for student ${studentId}`);

      return assessment;
    } catch (error) {
      throw new BadRequestException(`Failed to assess student fees: ${error.message}`);
    }
  }

  // Bulk fee updates
  async bulkUpdateFeeStructures(bulkUpdate: BulkFeeUpdate): Promise<{
    updated: number;
    failed: string[];
    results: any[];
  }> {
    try {
      const results = [];
      const failed = [];
      let updated = 0;

      for (const feeId of bulkUpdate.feeStructureIds) {
        try {
          const result = await this.updateFeeStructure(feeId, bulkUpdate.updateData);
          results.push({ feeId, status: 'success', data: result });
          updated++;
        } catch (error) {
          failed.push(feeId);
          results.push({ feeId, status: 'failed', error: error.message });
        }
      }

      return { updated, failed, results };
    } catch (error) {
      throw new BadRequestException(`Bulk update failed: ${error.message}`);
    }
  }

  // Create fee structure from template
  async createFromTemplate(templateId: string, variables: Record<string, any>): Promise<FeeStructureConfig[]> {
    try {
      const template = await this.getFeeStructureTemplate(templateId);
      const createdFees = [];

      for (const feeConfig of template.feeStructures) {
        // Replace template variables
        const processedConfig = this.processTemplateVariables(feeConfig, variables);
        const created = await this.createFeeStructure(processedConfig);
        createdFees.push(created);
      }

      return createdFees;
    } catch (error) {
      throw new BadRequestException(`Failed to create from template: ${error.message}`);
    }
  }

  // Get fee structure analytics
  async getFeeStructureAnalytics(filters: {
    dateRange?: { start: Date; end: Date };
    type?: string;
    category?: string;
  } = {}): Promise<{
    totalRevenue: number;
    feeTypeBreakdown: Record<string, number>;
    categoryBreakdown: Record<string, number>;
    trends: { date: Date; amount: number; count: number }[];
    topFees: { feeId: string; name: string; revenue: number }[];
  }> {
    try {
      // Mock analytics data
      return {
        totalRevenue: 2500000,
        feeTypeBreakdown: {
          'TUITION': 2000000,
          'TECHNOLOGY': 150000,
          'LABORATORY': 100000,
          'ACTIVITY': 75000,
          'PARKING': 50000,
          'LIBRARY': 25000
        },
        categoryBreakdown: {
          'ACADEMIC': 2100000,
          'SERVICES': 225000,
          'ACTIVITIES': 75000,
          'HOUSING': 100000
        },
        trends: [
          { date: new Date('2025-01-01'), amount: 500000, count: 1200 },
          { date: new Date('2025-02-01'), amount: 450000, count: 1150 },
          { date: new Date('2025-03-01'), amount: 480000, count: 1180 }
        ],
        topFees: [
          { feeId: 'fee_tuition_undergraduate', name: 'Undergraduate Tuition', revenue: 1500000 },
          { feeId: 'fee_tuition_graduate', name: 'Graduate Tuition', revenue: 500000 },
          { feeId: 'fee_technology', name: 'Technology Fee', revenue: 150000 }
        ]
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get analytics: ${error.message}`);
    }
  }

  // Private helper methods
  private validateFeeStructureConfig(config: Partial<FeeStructureConfig>): void {
    if (!config.name || config.name.trim().length === 0) {
      throw new BadRequestException('Fee structure name is required');
    }

    if (!config.type) {
      throw new BadRequestException('Fee structure type is required');
    }

    if (!config.category) {
      throw new BadRequestException('Fee structure category is required');
    }

    if (config.amount === undefined || config.amount < 0) {
      throw new BadRequestException('Fee amount must be a non-negative number');
    }

    if (config.effectiveDate && config.expirationDate) {
      if (config.effectiveDate >= config.expirationDate) {
        throw new BadRequestException('Effective date must be before expiration date');
      }
    }

    if (config.calculationMethod === 'TIERED' && (!config.tierStructure || config.tierStructure.length === 0)) {
      throw new BadRequestException('Tier structure is required for tiered calculation method');
    }
  }

  private async checkFeeStructureConflicts(config: Partial<FeeStructureConfig>): Promise<void> {
    // Check for duplicate names within the same category and term
    const existing = await this.getFeeStructures({
      category: config.category,
      isActive: true
    });

    const conflicts = existing.filter(fee => 
      fee.name.toLowerCase() === config.name?.toLowerCase() &&
      fee.type === config.type
    );

    if (conflicts.length > 0) {
      throw new ConflictException(`Fee structure with name "${config.name}" already exists in category "${config.category}"`);
    }
  }

  private async isFeeStructureInUse(feeStructureId: string): Promise<boolean> {
    // Mock check - in real implementation, check against billing records
    return Math.random() > 0.5; // 50% chance it's in use
  }

  private async getApplicableFeeStructures(
    enrollmentData: any,
    termId: string
  ): Promise<FeeStructureConfig[]> {
    const allFees = await this.getFeeStructures({ isActive: true });
    
    return allFees.filter(fee => {
      const applicability = fee.applicableTo;
      
      // Check program eligibility
      if (applicability.programs && !applicability.programs.includes(enrollmentData.programId)) {
        return false;
      }

      // Check level eligibility
      if (applicability.levels && !applicability.levels.includes(enrollmentData.level)) {
        return false;
      }

      // Check residency status
      if (applicability.residencyStatus && !applicability.residencyStatus.includes(enrollmentData.residencyStatus)) {
        return false;
      }

      // Check enrollment status
      if (applicability.enrollmentStatus && !applicability.enrollmentStatus.includes(enrollmentData.enrollmentStatus)) {
        return false;
      }

      return true;
    });
  }

  private async calculateIndividualFee(
    feeStructure: FeeStructureConfig,
    enrollmentData: any
  ): Promise<{
    baseAmount: number;
    calculatedAmount: number;
    discountAmount?: number;
    appliedDiscounts?: AppliedDiscount[];
    units?: number;
    rate?: number;
  }> {
    let baseAmount = feeStructure.amount;
    let calculatedAmount = baseAmount;
    let units: number | undefined;
    let rate: number | undefined;

    // Apply calculation method
    switch (feeStructure.calculationMethod) {
      case 'FIXED':
        // Amount remains as-is
        break;
      
      case 'PER_CREDIT':
        units = enrollmentData.creditHours;
        rate = feeStructure.amount;
        calculatedAmount = rate * units;
        break;

      case 'PERCENTAGE':
        // Percentage of some base amount (e.g., tuition)
        rate = feeStructure.amount / 100;
        calculatedAmount = baseAmount * rate;
        break;

      case 'TIERED':
        if (feeStructure.tierStructure) {
          calculatedAmount = this.calculateTieredAmount(enrollmentData.creditHours, feeStructure.tierStructure);
        }
        break;
    }

    // Apply discounts if applicable
    const discountResult = this.applyDiscounts(calculatedAmount, feeStructure.discounts || [], enrollmentData);

    return {
      baseAmount,
      calculatedAmount: discountResult.finalAmount,
      discountAmount: discountResult.totalDiscount,
      appliedDiscounts: discountResult.appliedDiscounts,
      units,
      rate
    };
  }

  private calculateTieredAmount(value: number, tiers: FeeTier[]): number {
    let totalAmount = 0;
    let remainingValue = value;

    for (const tier of tiers.sort((a, b) => a.minValue - b.minValue)) {
      if (remainingValue <= 0) break;

      const tierMin = tier.minValue;
      const tierMax = tier.maxValue || Infinity;
      const tierRange = Math.min(tierMax - tierMin, remainingValue);

      if (tierRange > 0) {
        totalAmount += tierRange * tier.amount;
        remainingValue -= tierRange;
      }
    }

    return totalAmount;
  }

  private applyDiscounts(
    amount: number,
    discounts: FeeDiscount[],
    enrollmentData: any
  ): {
    finalAmount: number;
    totalDiscount: number;
    appliedDiscounts: AppliedDiscount[];
  } {
    let finalAmount = amount;
    let totalDiscount = 0;
    const appliedDiscounts: AppliedDiscount[] = [];

    for (const discount of discounts) {
      // Check if discount conditions are met
      if (this.evaluateDiscountConditions(discount.conditions, enrollmentData)) {
        let discountAmount = 0;

        if (discount.type === 'PERCENTAGE') {
          discountAmount = finalAmount * (discount.value / 100);
        } else {
          discountAmount = Math.min(discount.value, finalAmount);
        }

        finalAmount -= discountAmount;
        totalDiscount += discountAmount;

        appliedDiscounts.push({
          discountId: discount.id,
          name: discount.name,
          type: discount.type,
          value: discount.value,
          discountAmount,
          appliedTo: [amount.toString()]
        });
      }
    }

    return { finalAmount, totalDiscount, appliedDiscounts };
  }

  private evaluateDiscountConditions(conditions: Record<string, any>, enrollmentData: any): boolean {
    // Simple condition evaluation - in real implementation, use a more sophisticated rule engine
    for (const [key, value] of Object.entries(conditions)) {
      if (enrollmentData[key] !== value) {
        return false;
      }
    }
    return true;
  }

  private generatePaymentSchedule(feeStructures: FeeStructureConfig[], totalAmount: number): PaymentInstallment[] {
    // Use the most restrictive payment schedule among applicable fees
    const schedules = feeStructures.map(fee => fee.paymentSchedule);
    const immediatePayment = schedules.find(schedule => schedule.type === 'IMMEDIATE');
    
    if (immediatePayment) {
      return [{
        sequence: 1,
        amount: totalAmount,
        dueDate: new Date(),
        description: 'Full Payment Due',
        isPaid: false
      }];
    }

    // Generate installment schedule
    const installmentSchedule = schedules.find(schedule => schedule.type === 'INSTALLMENTS');
    if (installmentSchedule && installmentSchedule.installments) {
      return installmentSchedule.installments.map(installment => ({
        sequence: installment.sequence,
        amount: totalAmount * (installment.percentage / 100),
        dueDate: installment.dueDate,
        description: installment.description || `Installment ${installment.sequence}`,
        isPaid: false
      }));
    }

    // Default to immediate payment
    return [{
      sequence: 1,
      amount: totalAmount,
      dueDate: new Date(),
      description: 'Full Payment Due',
      isPaid: false
    }];
  }

  private calculateDueDate(feeStructures: FeeStructureConfig[]): Date {
    // Use the earliest due date among all applicable fees
    const dueDates = feeStructures.map(fee => {
      if (fee.paymentSchedule.type === 'IMMEDIATE') {
        return new Date();
      } else if (fee.paymentSchedule.dueDate) {
        return fee.paymentSchedule.dueDate;
      } else if (fee.paymentSchedule.installments && fee.paymentSchedule.installments.length > 0) {
        return fee.paymentSchedule.installments[0].dueDate;
      }
      return new Date();
    });

    return new Date(Math.min(...dueDates.map(date => date.getTime())));
  }

  private async getPaymentPlanDetails(paymentPlanId: string): Promise<PaymentPlanDetails> {
    // Mock payment plan details
    return {
      planId: paymentPlanId,
      installments: [
        {
          sequence: 1,
          amount: 2500,
          dueDate: new Date('2025-01-15'),
          description: 'First Payment',
          isPaid: false
        },
        {
          sequence: 2,
          amount: 2500,
          dueDate: new Date('2025-03-15'),
          description: 'Second Payment',
          isPaid: false
        }
      ],
      setupFee: 25,
      interestRate: 0
    };
  }

  private async getFeeStructureTemplate(templateId: string): Promise<FeeStructureTemplate> {
    // Mock template
    return {
      name: 'Standard Undergraduate Program',
      description: 'Standard fee structure for undergraduate programs',
      category: 'ACADEMIC',
      feeStructures: [
        {
          name: '{{program}} Tuition',
          type: 'TUITION',
          category: 'ACADEMIC',
          amount: 15000,
          calculationMethod: 'FIXED'
        },
        {
          name: 'Technology Fee',
          type: 'TECHNOLOGY',
          category: 'SERVICES',
          amount: 250,
          calculationMethod: 'FIXED'
        }
      ],
      variables: {
        program: 'Program Name',
        baseAmount: 15000
      }
    };
  }

  private processTemplateVariables(
    config: Partial<FeeStructureConfig>,
    variables: Record<string, any>
  ): Partial<FeeStructureConfig> {
    const processed = { ...config };

    // Replace variables in strings
    if (processed.name) {
      processed.name = this.replaceVariables(processed.name, variables);
    }

    if (processed.description) {
      processed.description = this.replaceVariables(processed.description, variables);
    }

    // Replace variables in amount
    if (variables.baseAmount && typeof processed.amount === 'string') {
      processed.amount = variables.baseAmount;
    }

    return processed;
  }

  private replaceVariables(text: string, variables: Record<string, any>): string {
    let result = text;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{${key}}}`, 'g');
      result = result.replace(regex, String(value));
    }
    return result;
  }
}