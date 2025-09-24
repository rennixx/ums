import { 
  IsOptional, 
  IsString, 
  IsNumber, 
  IsDate, 
  IsEnum, 
  IsArray, 
  IsBoolean, 
  ValidateNested, 
  Min, 
  Max,
  IsDecimal,
  ArrayNotEmpty,
  IsNotEmpty,
  IsDateString,
  IsUUID,
  IsPositive
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Import enums from service
import {
  PaymentPlanStatus,
  InstallmentStatus,
  PaymentFrequency,
  PlanType,
  InterestType
} from '../services/payment-plans.service';

// Base DTOs
export class CreatePaymentPlanDto {
  @ApiProperty({
    description: 'Student ID for the payment plan',
    example: 'stu_12345'
  })
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @ApiProperty({
    description: 'Type of payment plan',
    enum: PlanType,
    example: PlanType.TUITION
  })
  @IsEnum(PlanType)
  planType: PlanType;

  @ApiProperty({
    description: 'Payment plan title',
    example: 'Spring 2025 Tuition Payment Plan'
  })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({
    description: 'Payment plan description',
    example: 'Monthly payment plan for spring semester tuition'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Total amount to be paid',
    example: 15000,
    minimum: 1
  })
  @IsNumber()
  @IsPositive()
  totalAmount: number;

  @ApiProperty({
    description: 'Down payment amount',
    example: 3000,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  downPayment: number;

  @ApiProperty({
    description: 'Number of installments',
    example: 4,
    minimum: 1,
    maximum: 24
  })
  @IsNumber()
  @Min(1)
  @Max(24)
  numberOfInstallments: number;

  @ApiProperty({
    description: 'Payment frequency',
    enum: PaymentFrequency,
    example: PaymentFrequency.MONTHLY
  })
  @IsEnum(PaymentFrequency)
  paymentFrequency: PaymentFrequency;

  @ApiProperty({
    description: 'Plan start date',
    example: '2025-01-01',
    type: String
  })
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional({
    description: 'Interest rate percentage',
    example: 3.5,
    minimum: 0,
    maximum: 50
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  interestRate?: number;

  @ApiPropertyOptional({
    description: 'Interest type',
    enum: InterestType,
    example: InterestType.SIMPLE
  })
  @IsOptional()
  @IsEnum(InterestType)
  interestType?: InterestType;

  @ApiPropertyOptional({
    description: 'Setup fee amount',
    example: 50,
    minimum: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  setupFee?: number;

  @ApiPropertyOptional({
    description: 'Enable auto-pay',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  autoPayEnabled?: boolean;
}

export class UpdatePaymentPlanDto {
  @ApiPropertyOptional({
    description: 'Payment plan title',
    example: 'Updated Spring 2025 Tuition Payment Plan'
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({
    description: 'Payment plan description',
    example: 'Updated monthly payment plan for spring semester tuition'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Payment plan status',
    enum: PaymentPlanStatus,
    example: PaymentPlanStatus.PAUSED
  })
  @IsOptional()
  @IsEnum(PaymentPlanStatus)
  status?: PaymentPlanStatus;

  @ApiPropertyOptional({
    description: 'Enable auto-pay',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  autoPayEnabled?: boolean;
}

export class PaymentPlanResponseDto {
  @ApiProperty({
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Student ID',
    example: 'stu_12345'
  })
  @IsString()
  studentId: string;

  @ApiProperty({
    description: 'Plan type',
    enum: PlanType,
    example: PlanType.TUITION
  })
  @IsEnum(PlanType)
  planType: PlanType;

  @ApiProperty({
    description: 'Payment plan title',
    example: 'Spring 2025 Tuition Payment Plan'
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Payment plan description',
    example: 'Monthly payment plan for spring semester tuition'
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Total amount',
    example: 15000
  })
  @IsNumber()
  totalAmount: number;

  @ApiProperty({
    description: 'Down payment amount',
    example: 3000
  })
  @IsNumber()
  downPayment: number;

  @ApiProperty({
    description: 'Remaining balance',
    example: 6000
  })
  @IsNumber()
  remainingBalance: number;

  @ApiProperty({
    description: 'Number of installments',
    example: 4
  })
  @IsNumber()
  numberOfInstallments: number;

  @ApiProperty({
    description: 'Payment frequency',
    enum: PaymentFrequency,
    example: PaymentFrequency.MONTHLY
  })
  @IsEnum(PaymentFrequency)
  paymentFrequency: PaymentFrequency;

  @ApiProperty({
    description: 'Start date',
    example: '2025-01-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty({
    description: 'End date',
    example: '2025-05-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @ApiProperty({
    description: 'Payment plan status',
    enum: PaymentPlanStatus,
    example: PaymentPlanStatus.ACTIVE
  })
  @IsEnum(PaymentPlanStatus)
  status: PaymentPlanStatus;

  @ApiProperty({
    description: 'Interest rate percentage',
    example: 3.5
  })
  @IsNumber()
  interestRate: number;

  @ApiProperty({
    description: 'Interest type',
    enum: InterestType,
    example: InterestType.SIMPLE
  })
  @IsEnum(InterestType)
  interestType: InterestType;

  @ApiProperty({
    description: 'Setup fee amount',
    example: 50
  })
  @IsNumber()
  setupFee: number;

  @ApiProperty({
    description: 'Late fee amount',
    example: 25
  })
  @IsNumber()
  lateFeeAmount: number;

  @ApiProperty({
    description: 'Late fee grace period in days',
    example: 5
  })
  @IsNumber()
  lateFeeGracePeriod: number;

  @ApiProperty({
    description: 'Auto-pay enabled',
    example: true
  })
  @IsBoolean()
  autoPayEnabled: boolean;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-12-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-01-15T10:30:00Z'
  })
  @IsDate()
  @Type(() => Date)
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Activation date',
    example: '2024-12-01T00:00:00Z'
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  activatedAt?: Date;

  @ApiPropertyOptional({
    description: 'Completion date',
    example: '2025-05-01T00:00:00Z'
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  completedAt?: Date;
}

export class InstallmentResponseDto {
  @ApiProperty({
    description: 'Installment ID',
    example: 'inst_12345'
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  @IsString()
  paymentPlanId: string;

  @ApiProperty({
    description: 'Installment sequence number',
    example: 1
  })
  @IsNumber()
  sequenceNumber: number;

  @ApiProperty({
    description: 'Installment amount',
    example: 3000
  })
  @IsNumber()
  amount: number;

  @ApiProperty({
    description: 'Principal amount',
    example: 2950
  })
  @IsNumber()
  principalAmount: number;

  @ApiProperty({
    description: 'Interest amount',
    example: 50
  })
  @IsNumber()
  interestAmount: number;

  @ApiProperty({
    description: 'Fee amount',
    example: 0
  })
  @IsNumber()
  feeAmount: number;

  @ApiProperty({
    description: 'Due date',
    example: '2025-02-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  dueDate: Date;

  @ApiPropertyOptional({
    description: 'Paid date',
    example: '2025-01-28T00:00:00Z'
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  paidDate?: Date;

  @ApiProperty({
    description: 'Installment status',
    enum: InstallmentStatus,
    example: InstallmentStatus.DUE
  })
  @IsEnum(InstallmentStatus)
  status: InstallmentStatus;

  @ApiProperty({
    description: 'Late fee amount',
    example: 0
  })
  @IsNumber()
  lateFeeAmount: number;

  @ApiProperty({
    description: 'Remaining balance after this installment',
    example: 9000
  })
  @IsNumber()
  remainingBalance: number;

  @ApiPropertyOptional({
    description: 'Payment method used',
    example: 'Credit Card'
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({
    description: 'Transaction ID',
    example: 'txn_12345'
  })
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiPropertyOptional({
    description: 'Notes',
    example: 'Payment processed successfully'
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-12-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-01-28T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  updatedAt: Date;
}

export class ProcessInstallmentPaymentDto {
  @ApiProperty({
    description: 'Payment amount',
    example: 3025,
    minimum: 0.01
  })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({
    description: 'Payment method',
    example: 'Credit Card'
  })
  @IsString()
  @IsNotEmpty()
  paymentMethod: string;

  @ApiPropertyOptional({
    description: 'Transaction ID from payment processor',
    example: 'txn_abc123'
  })
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiPropertyOptional({
    description: 'Payment notes',
    example: 'Payment made with late fee'
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreatePlanTemplateDto {
  @ApiProperty({
    description: 'Template name',
    example: 'Standard Tuition Plan'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Template description',
    example: 'Monthly payment plan for tuition'
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Plan type',
    enum: PlanType,
    example: PlanType.TUITION
  })
  @IsEnum(PlanType)
  planType: PlanType;

  @ApiProperty({
    description: 'Default number of installments',
    example: 4,
    minimum: 1,
    maximum: 24
  })
  @IsNumber()
  @Min(1)
  @Max(24)
  defaultInstallments: number;

  @ApiProperty({
    description: 'Default payment frequency',
    enum: PaymentFrequency,
    example: PaymentFrequency.MONTHLY
  })
  @IsEnum(PaymentFrequency)
  defaultFrequency: PaymentFrequency;

  @ApiProperty({
    description: 'Interest rate percentage',
    example: 3.5,
    minimum: 0,
    maximum: 50
  })
  @IsNumber()
  @Min(0)
  @Max(50)
  interestRate: number;

  @ApiProperty({
    description: 'Interest type',
    enum: InterestType,
    example: InterestType.SIMPLE
  })
  @IsEnum(InterestType)
  interestType: InterestType;

  @ApiProperty({
    description: 'Setup fee amount',
    example: 50,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  setupFee: number;

  @ApiProperty({
    description: 'Late fee amount',
    example: 25,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  lateFeeAmount: number;

  @ApiProperty({
    description: 'Minimum down payment amount',
    example: 1000,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  minimumDownPayment: number;

  @ApiProperty({
    description: 'Maximum plan amount',
    example: 50000,
    minimum: 1
  })
  @IsNumber()
  @IsPositive()
  maximumAmount: number;

  @ApiProperty({
    description: 'Requires approval',
    example: false
  })
  @IsBoolean()
  requiresApproval: boolean;

  @ApiPropertyOptional({
    description: 'Eligibility criteria',
    example: { minGPA: 2.0, minCreditHours: 12 }
  })
  @IsOptional()
  eligibilityCriteria?: Record<string, any>;
}

export class PaymentPlanTemplateResponseDto {
  @ApiProperty({
    description: 'Template ID',
    example: 'template_12345'
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Template name',
    example: 'Standard Tuition Plan'
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Template description',
    example: 'Monthly payment plan for tuition'
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Plan type',
    enum: PlanType,
    example: PlanType.TUITION
  })
  @IsEnum(PlanType)
  planType: PlanType;

  @ApiProperty({
    description: 'Default number of installments',
    example: 4
  })
  @IsNumber()
  defaultInstallments: number;

  @ApiProperty({
    description: 'Default payment frequency',
    enum: PaymentFrequency,
    example: PaymentFrequency.MONTHLY
  })
  @IsEnum(PaymentFrequency)
  defaultFrequency: PaymentFrequency;

  @ApiProperty({
    description: 'Interest rate percentage',
    example: 3.5
  })
  @IsNumber()
  interestRate: number;

  @ApiProperty({
    description: 'Interest type',
    enum: InterestType,
    example: InterestType.SIMPLE
  })
  @IsEnum(InterestType)
  interestType: InterestType;

  @ApiProperty({
    description: 'Setup fee amount',
    example: 50
  })
  @IsNumber()
  setupFee: number;

  @ApiProperty({
    description: 'Late fee amount',
    example: 25
  })
  @IsNumber()
  lateFeeAmount: number;

  @ApiProperty({
    description: 'Late fee grace period in days',
    example: 5
  })
  @IsNumber()
  lateFeeGracePeriod: number;

  @ApiProperty({
    description: 'Minimum down payment amount',
    example: 1000
  })
  @IsNumber()
  minimumDownPayment: number;

  @ApiProperty({
    description: 'Maximum plan amount',
    example: 50000
  })
  @IsNumber()
  maximumAmount: number;

  @ApiProperty({
    description: 'Requires approval',
    example: false
  })
  @IsBoolean()
  requiresApproval: boolean;

  @ApiProperty({
    description: 'Template is active',
    example: true
  })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({
    description: 'Eligibility criteria',
    example: { minGPA: 2.0, minCreditHours: 12 }
  })
  eligibilityCriteria: Record<string, any>;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-08-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2024-08-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  updatedAt: Date;
}

export class SetupAutoPayDto {
  @ApiProperty({
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  @IsString()
  @IsNotEmpty()
  paymentPlanId: string;

  @ApiProperty({
    description: 'Payment method ID',
    example: 'pm_12345'
  })
  @IsString()
  @IsNotEmpty()
  paymentMethodId: string;

  @ApiProperty({
    description: 'Days before due date to process payment',
    example: 3,
    minimum: 1,
    maximum: 14
  })
  @IsNumber()
  @Min(1)
  @Max(14)
  daysBefore: number;

  @ApiProperty({
    description: 'Send email notification',
    example: true
  })
  @IsBoolean()
  emailNotification: boolean;

  @ApiProperty({
    description: 'Send SMS notification',
    example: false
  })
  @IsBoolean()
  smsNotification: boolean;
}

export class AutoPayResponseDto {
  @ApiProperty({
    description: 'Auto-pay setup ID',
    example: 'autopay_12345'
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  @IsString()
  paymentPlanId: string;

  @ApiProperty({
    description: 'Payment method ID',
    example: 'pm_12345'
  })
  @IsString()
  paymentMethodId: string;

  @ApiProperty({
    description: 'Auto-pay is enabled',
    example: true
  })
  @IsBoolean()
  isEnabled: boolean;

  @ApiProperty({
    description: 'Days before due date to process',
    example: 3
  })
  @IsNumber()
  daysBefore: number;

  @ApiProperty({
    description: 'Maximum retry attempts',
    example: 3
  })
  @IsNumber()
  maxRetries: number;

  @ApiProperty({
    description: 'Retry interval in hours',
    example: 24
  })
  @IsNumber()
  retryInterval: number;

  @ApiProperty({
    description: 'Email notification enabled',
    example: true
  })
  @IsBoolean()
  emailNotification: boolean;

  @ApiProperty({
    description: 'SMS notification enabled',
    example: false
  })
  @IsBoolean()
  smsNotification: boolean;

  @ApiPropertyOptional({
    description: 'Last processed date',
    example: '2025-01-15T10:30:00Z'
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastProcessedDate?: Date;

  @ApiPropertyOptional({
    description: 'Next process date',
    example: '2025-02-01T10:30:00Z'
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  nextProcessDate?: Date;

  @ApiProperty({
    description: 'Failure count',
    example: 0
  })
  @IsNumber()
  failureCount: number;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-12-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-01-15T10:30:00Z'
  })
  @IsDate()
  @Type(() => Date)
  updatedAt: Date;
}

export class RequestPlanModificationDto {
  @ApiProperty({
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  @IsString()
  @IsNotEmpty()
  paymentPlanId: string;

  @ApiProperty({
    description: 'Type of modification',
    example: 'deferment',
    enum: ['deferment', 'reduction', 'extension', 'interest_adjustment']
  })
  @IsString()
  @IsNotEmpty()
  modificationType: 'deferment' | 'reduction' | 'extension' | 'interest_adjustment';

  @ApiProperty({
    description: 'User requesting the modification',
    example: 'stu_12345'
  })
  @IsString()
  @IsNotEmpty()
  requestedBy: string;

  @ApiProperty({
    description: 'Reason for modification',
    example: 'Financial hardship due to job loss'
  })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiProperty({
    description: 'New value for the modification',
    example: '2025-03-01'
  })
  newValue: any;

  @ApiPropertyOptional({
    description: 'Supporting documents',
    example: ['doc_12345', 'doc_67890']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documents?: string[];
}

export class PlanModificationResponseDto {
  @ApiProperty({
    description: 'Modification ID',
    example: 'mod_12345'
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  @IsString()
  paymentPlanId: string;

  @ApiProperty({
    description: 'Type of modification',
    example: 'deferment'
  })
  @IsString()
  modificationType: string;

  @ApiProperty({
    description: 'User who requested the modification',
    example: 'stu_12345'
  })
  @IsString()
  requestedBy: string;

  @ApiPropertyOptional({
    description: 'User who approved the modification',
    example: 'admin_12345'
  })
  @IsOptional()
  @IsString()
  approvedBy?: string;

  @ApiProperty({
    description: 'Request date',
    example: '2025-01-10T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  requestDate: Date;

  @ApiPropertyOptional({
    description: 'Approval date',
    example: '2025-01-11T00:00:00Z'
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  approvalDate?: Date;

  @ApiProperty({
    description: 'Effective date',
    example: '2025-03-01T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  effectiveDate: Date;

  @ApiProperty({
    description: 'Original value',
    example: '2025-02-01T00:00:00Z'
  })
  originalValue: any;

  @ApiProperty({
    description: 'New value',
    example: '2025-03-01T00:00:00Z'
  })
  newValue: any;

  @ApiProperty({
    description: 'Reason for modification',
    example: 'Financial hardship due to job loss'
  })
  @IsString()
  reason: string;

  @ApiProperty({
    description: 'Modification status',
    example: 'pending',
    enum: ['pending', 'approved', 'rejected']
  })
  @IsString()
  status: 'pending' | 'approved' | 'rejected';

  @ApiProperty({
    description: 'Supporting documents',
    example: ['doc_12345', 'doc_67890']
  })
  @IsArray()
  @IsString({ each: true })
  documents: string[];

  @ApiProperty({
    description: 'Creation date',
    example: '2025-01-10T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
    example: '2025-01-11T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  updatedAt: Date;
}

export class PlanCalculationRequestDto {
  @ApiProperty({
    description: 'Total amount',
    example: 15000,
    minimum: 1
  })
  @IsNumber()
  @IsPositive()
  totalAmount: number;

  @ApiProperty({
    description: 'Down payment amount',
    example: 3000,
    minimum: 0
  })
  @IsNumber()
  @Min(0)
  downPayment: number;

  @ApiProperty({
    description: 'Number of installments',
    example: 4,
    minimum: 1,
    maximum: 24
  })
  @IsNumber()
  @Min(1)
  @Max(24)
  numberOfInstallments: number;

  @ApiProperty({
    description: 'Payment frequency',
    enum: PaymentFrequency,
    example: PaymentFrequency.MONTHLY
  })
  @IsEnum(PaymentFrequency)
  paymentFrequency: PaymentFrequency;

  @ApiProperty({
    description: 'Start date',
    example: '2025-01-01',
    type: String
  })
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional({
    description: 'Interest rate percentage',
    example: 3.5,
    minimum: 0,
    maximum: 50
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  interestRate?: number;

  @ApiPropertyOptional({
    description: 'Interest type',
    enum: InterestType,
    example: InterestType.SIMPLE
  })
  @IsOptional()
  @IsEnum(InterestType)
  interestType?: InterestType;

  @ApiPropertyOptional({
    description: 'Setup fee amount',
    example: 50,
    minimum: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  setupFee?: number;
}

export class PlanCalculationResponseDto {
  @ApiProperty({
    description: 'Total amount',
    example: 15000
  })
  @IsNumber()
  totalAmount: number;

  @ApiProperty({
    description: 'Down payment amount',
    example: 3000
  })
  @IsNumber()
  downPayment: number;

  @ApiProperty({
    description: 'Financed amount',
    example: 12000
  })
  @IsNumber()
  financedAmount: number;

  @ApiProperty({
    description: 'Number of installments',
    example: 4
  })
  @IsNumber()
  numberOfInstallments: number;

  @ApiProperty({
    description: 'Installment amount',
    example: 3087.50
  })
  @IsNumber()
  installmentAmount: number;

  @ApiProperty({
    description: 'Total interest',
    example: 350
  })
  @IsNumber()
  totalInterest: number;

  @ApiProperty({
    description: 'Total fees',
    example: 50
  })
  @IsNumber()
  totalFees: number;

  @ApiProperty({
    description: 'Total payable amount',
    example: 15400
  })
  @IsNumber()
  totalPayable: number;

  @ApiProperty({
    description: 'Effective APR percentage',
    example: 7.25
  })
  @IsNumber()
  effectiveAPR: number;

  @ApiProperty({
    description: 'Payment schedule',
    type: 'object'
  })
  schedule: any;
}

export class PlanAnalyticsResponseDto {
  @ApiProperty({
    description: 'Total number of plans',
    example: 150
  })
  @IsNumber()
  totalPlans: number;

  @ApiProperty({
    description: 'Number of active plans',
    example: 120
  })
  @IsNumber()
  activePlans: number;

  @ApiProperty({
    description: 'Number of completed plans',
    example: 25
  })
  @IsNumber()
  completedPlans: number;

  @ApiProperty({
    description: 'Number of defaulted plans',
    example: 5
  })
  @IsNumber()
  defaultedPlans: number;

  @ApiProperty({
    description: 'Total value of all plans',
    example: 2250000
  })
  @IsNumber()
  totalValue: number;

  @ApiProperty({
    description: 'Average plan amount',
    example: 15000
  })
  @IsNumber()
  averageAmount: number;

  @ApiProperty({
    description: 'Collection rate percentage',
    example: 94.5
  })
  @IsNumber()
  collectionRate: number;

  @ApiProperty({
    description: 'On-time payment rate percentage',
    example: 87.3
  })
  @IsNumber()
  onTimePaymentRate: number;

  @ApiProperty({
    description: 'Average days late',
    example: 3.2
  })
  @IsNumber()
  averageDaysLate: number;

  @ApiProperty({
    description: 'Most popular payment frequency',
    enum: PaymentFrequency,
    example: PaymentFrequency.MONTHLY
  })
  @IsEnum(PaymentFrequency)
  popularFrequency: PaymentFrequency;

  @ApiProperty({
    description: 'Risk distribution',
    example: { 'Low Risk': 60, 'Medium Risk': 30, 'High Risk': 10 }
  })
  riskDistribution: Record<string, number>;
}

// Query DTOs for API endpoints
export class GetPaymentPlansQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by student ID',
    example: 'stu_12345'
  })
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiPropertyOptional({
    description: 'Filter by plan type',
    enum: PlanType
  })
  @IsOptional()
  @IsEnum(PlanType)
  planType?: PlanType;

  @ApiPropertyOptional({
    description: 'Filter by status',
    enum: PaymentPlanStatus
  })
  @IsOptional()
  @IsEnum(PaymentPlanStatus)
  status?: PaymentPlanStatus;

  @ApiPropertyOptional({
    description: 'Start date for filtering',
    example: '2025-01-01'
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for filtering',
    example: '2025-12-31'
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    minimum: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Items per page',
    example: 20,
    minimum: 1,
    maximum: 100
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class AutoPayProcessResponseDto {
  @ApiProperty({
    description: 'Payment processing success',
    example: true
  })
  @IsBoolean()
  success: boolean;

  @ApiPropertyOptional({
    description: 'Transaction ID if successful',
    example: 'txn_abc123'
  })
  @IsOptional()
  @IsString()
  transactionId?: string;

  @ApiPropertyOptional({
    description: 'Error message if failed',
    example: 'Insufficient funds'
  })
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiPropertyOptional({
    description: 'Next retry date if failed',
    example: '2025-01-16T10:30:00Z'
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  nextRetry?: Date;
}