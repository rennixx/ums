import {
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsEnum,
  IsArray,
  IsDateString,
  IsObject,
  Min,
  Max,
  ValidateNested,
  ArrayMinSize,
  Length
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import {
  ApiProperty,
  ApiPropertyOptional,
  PartialType,
  PickType,
  OmitType
} from '@nestjs/swagger';

// Enums
export enum FeeType {
  TUITION = 'TUITION',
  COURSE_FEE = 'COURSE_FEE',
  DORMITORY = 'DORMITORY',
  MEAL_PLAN = 'MEAL_PLAN',
  TECHNOLOGY = 'TECHNOLOGY',
  LABORATORY = 'LABORATORY',
  LIBRARY = 'LIBRARY',
  ACTIVITY = 'ACTIVITY',
  PARKING = 'PARKING',
  HEALTH = 'HEALTH',
  OTHER = 'OTHER'
}

export enum FeeCategory {
  ACADEMIC = 'ACADEMIC',
  HOUSING = 'HOUSING',
  DINING = 'DINING',
  SERVICES = 'SERVICES',
  ACTIVITIES = 'ACTIVITIES'
}

export enum CalculationMethod {
  FIXED = 'FIXED',
  PER_CREDIT = 'PER_CREDIT',
  PERCENTAGE = 'PERCENTAGE',
  TIERED = 'TIERED'
}

export enum PaymentScheduleType {
  IMMEDIATE = 'IMMEDIATE',
  DEFERRED = 'DEFERRED',
  INSTALLMENTS = 'INSTALLMENTS'
}

export enum DiscountType {
  PERCENTAGE = 'PERCENTAGE',
  FIXED_AMOUNT = 'FIXED_AMOUNT'
}

export enum LateFeeType {
  FIXED = 'FIXED',
  PERCENTAGE = 'PERCENTAGE'
}

export enum AssessmentStatus {
  PENDING = 'PENDING',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED'
}

// Nested DTOs
export class FeeApplicabilityDto {
  @ApiPropertyOptional({
    description: 'Applicable program IDs',
    type: [String],
    example: ['BS_CS', 'BA_ENG']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  programs?: string[];

  @ApiPropertyOptional({
    description: 'Applicable degree types',
    type: [String],
    example: ['BACHELOR', 'MASTER']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  degrees?: string[];

  @ApiPropertyOptional({
    description: 'Applicable academic levels',
    type: [String],
    example: ['UNDERGRADUATE', 'GRADUATE']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  levels?: string[];

  @ApiPropertyOptional({
    description: 'Applicable residency statuses',
    type: [String],
    example: ['RESIDENT', 'NON_RESIDENT', 'INTERNATIONAL']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  residencyStatus?: string[];

  @ApiPropertyOptional({
    description: 'Applicable enrollment statuses',
    type: [String],
    example: ['FULL_TIME', 'PART_TIME']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  enrollmentStatus?: string[];

  @ApiPropertyOptional({
    description: 'Applicable terms',
    type: [String],
    example: ['FALL', 'SPRING', 'SUMMER']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  terms?: string[];

  @ApiPropertyOptional({
    description: 'Applicable campuses',
    type: [String],
    example: ['MAIN', 'DOWNTOWN', 'ONLINE']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  campuses?: string[];

  @ApiPropertyOptional({
    description: 'Custom criteria for fee applicability',
    type: Object,
    example: { minCredits: 12, maxCredits: 18 }
  })
  @IsOptional()
  @IsObject()
  customCriteria?: Record<string, any>;
}

export class FeeTierDto {
  @ApiProperty({
    description: 'Minimum value for this tier',
    example: 0
  })
  @IsNumber()
  @Min(0)
  minValue: number;

  @ApiPropertyOptional({
    description: 'Maximum value for this tier (leave empty for no upper limit)',
    example: 12
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxValue?: number;

  @ApiProperty({
    description: 'Amount charged per unit in this tier',
    example: 500
  })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({
    description: 'Description of this tier',
    example: 'First 12 credit hours'
  })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  description?: string;
}

export class FeeDiscountDto {
  @ApiProperty({
    description: 'Unique identifier for the discount',
    example: 'discount_early_bird'
  })
  @IsString()
  @Length(1, 100)
  id: string;

  @ApiProperty({
    description: 'Name of the discount',
    example: 'Early Bird Discount'
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({
    description: 'Type of discount',
    enum: DiscountType,
    example: DiscountType.PERCENTAGE
  })
  @IsEnum(DiscountType)
  type: DiscountType;

  @ApiProperty({
    description: 'Discount value (percentage or fixed amount)',
    example: 10
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  value: number;

  @ApiProperty({
    description: 'Conditions that must be met for discount to apply',
    type: Object,
    example: { registrationDate: '2025-01-01' }
  })
  @IsObject()
  conditions: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Maximum number of times this discount can be applied',
    example: 1000
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxApplications?: number;

  @ApiProperty({
    description: 'Whether this discount can be combined with others',
    example: true
  })
  @IsBoolean()
  isStackable: boolean;
}

export class InstallmentConfigDto {
  @ApiProperty({
    description: 'Installment sequence number',
    example: 1
  })
  @IsNumber()
  @Min(1)
  sequence: number;

  @ApiProperty({
    description: 'Percentage of total amount due in this installment',
    example: 50
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  percentage: number;

  @ApiProperty({
    description: 'Due date for this installment',
    example: '2025-01-15T00:00:00.000Z'
  })
  @IsDateString()
  dueDate: Date;

  @ApiPropertyOptional({
    description: 'Description of this installment',
    example: 'First Payment'
  })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  description?: string;
}

export class LateFeeConfigDto {
  @ApiProperty({
    description: 'Whether late fees are enabled',
    example: true
  })
  @IsBoolean()
  isEnabled: boolean;

  @ApiProperty({
    description: 'Grace period in days before late fees apply',
    example: 7
  })
  @IsNumber()
  @Min(0)
  @Max(365)
  gracePeriod: number;

  @ApiProperty({
    description: 'Type of late fee calculation',
    enum: LateFeeType,
    example: LateFeeType.FIXED
  })
  @IsEnum(LateFeeType)
  feeType: LateFeeType;

  @ApiProperty({
    description: 'Late fee amount (fixed dollar amount or percentage)',
    example: 25
  })
  @IsNumber()
  @Min(0)
  feeAmount: number;

  @ApiPropertyOptional({
    description: 'Maximum late fee that can be charged',
    example: 100
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxLateFee?: number;

  @ApiPropertyOptional({
    description: 'Interval in days for compounding late fees',
    example: 30
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  compoundingInterval?: number;
}

export class PaymentScheduleConfigDto {
  @ApiProperty({
    description: 'Type of payment schedule',
    enum: PaymentScheduleType,
    example: PaymentScheduleType.INSTALLMENTS
  })
  @IsEnum(PaymentScheduleType)
  type: PaymentScheduleType;

  @ApiPropertyOptional({
    description: 'Due date for deferred payments',
    example: '2025-01-15T00:00:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  dueDate?: Date;

  @ApiPropertyOptional({
    description: 'Installment configuration for installment payments',
    type: [InstallmentConfigDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InstallmentConfigDto)
  @ArrayMinSize(1)
  installments?: InstallmentConfigDto[];

  @ApiPropertyOptional({
    description: 'Late fee policy configuration',
    type: LateFeeConfigDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LateFeeConfigDto)
  lateFeePolicy?: LateFeeConfigDto;
}

// Main DTOs
export class CreateFeeStructureDto {
  @ApiProperty({
    description: 'Name of the fee structure',
    example: 'Undergraduate Tuition'
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiPropertyOptional({
    description: 'Description of the fee structure',
    example: 'Per-semester tuition for undergraduate programs'
  })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  description?: string;

  @ApiProperty({
    description: 'Type of fee',
    enum: FeeType,
    example: FeeType.TUITION
  })
  @IsEnum(FeeType)
  type: FeeType;

  @ApiProperty({
    description: 'Category of fee',
    enum: FeeCategory,
    example: FeeCategory.ACADEMIC
  })
  @IsEnum(FeeCategory)
  category: FeeCategory;

  @ApiProperty({
    description: 'Base amount of the fee',
    example: 15000
  })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({
    description: 'Currency code',
    example: 'USD',
    default: 'USD'
  })
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @ApiPropertyOptional({
    description: 'Whether this fee is required for all applicable students',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @ApiPropertyOptional({
    description: 'Whether this fee is refundable',
    example: false,
    default: false
  })
  @IsOptional()
  @IsBoolean()
  isRefundable?: boolean;

  @ApiProperty({
    description: 'Fee applicability criteria',
    type: FeeApplicabilityDto
  })
  @ValidateNested()
  @Type(() => FeeApplicabilityDto)
  applicableTo: FeeApplicabilityDto;

  @ApiProperty({
    description: 'Date when this fee structure becomes effective',
    example: '2025-01-01T00:00:00.000Z'
  })
  @IsDateString()
  effectiveDate: Date;

  @ApiPropertyOptional({
    description: 'Date when this fee structure expires',
    example: '2025-12-31T23:59:59.999Z'
  })
  @IsOptional()
  @IsDateString()
  expirationDate?: Date;

  @ApiPropertyOptional({
    description: 'Method for calculating the fee amount',
    enum: CalculationMethod,
    example: CalculationMethod.FIXED,
    default: CalculationMethod.FIXED
  })
  @IsOptional()
  @IsEnum(CalculationMethod)
  calculationMethod?: CalculationMethod;

  @ApiPropertyOptional({
    description: 'Tier structure for tiered calculation method',
    type: [FeeTierDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FeeTierDto)
  tierStructure?: FeeTierDto[];

  @ApiPropertyOptional({
    description: 'Available discounts for this fee',
    type: [FeeDiscountDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FeeDiscountDto)
  discounts?: FeeDiscountDto[];

  @ApiProperty({
    description: 'Payment schedule configuration',
    type: PaymentScheduleConfigDto
  })
  @ValidateNested()
  @Type(() => PaymentScheduleConfigDto)
  paymentSchedule: PaymentScheduleConfigDto;

  @ApiPropertyOptional({
    description: 'Additional metadata for the fee structure',
    type: Object,
    example: { department: 'Engineering', requiresApproval: true }
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Whether this fee structure is active',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateFeeStructureDto extends PartialType(CreateFeeStructureDto) {}

export class FeeStructureFilterDto {
  @ApiPropertyOptional({
    description: 'Filter by fee type',
    enum: FeeType,
    example: FeeType.TUITION
  })
  @IsOptional()
  @IsEnum(FeeType)
  type?: FeeType;

  @ApiPropertyOptional({
    description: 'Filter by fee category',
    enum: FeeCategory,
    example: FeeCategory.ACADEMIC
  })
  @IsOptional()
  @IsEnum(FeeCategory)
  category?: FeeCategory;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by effective date',
    example: '2025-01-01T00:00:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  effectiveDate?: Date;

  @ApiPropertyOptional({
    description: 'Filter by program ID',
    example: 'BS_CS'
  })
  @IsOptional()
  @IsString()
  programId?: string;

  @ApiPropertyOptional({
    description: 'Filter by term ID',
    example: 'FALL_2025'
  })
  @IsOptional()
  @IsString()
  termId?: string;

  @ApiPropertyOptional({
    description: 'Search text in name or description',
    example: 'tuition'
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;
}

export class StudentEnrollmentDataDto {
  @ApiProperty({
    description: 'Student ID',
    example: 'student_12345'
  })
  @IsString()
  studentId: string;

  @ApiProperty({
    description: 'Program ID',
    example: 'BS_CS'
  })
  @IsString()
  programId: string;

  @ApiProperty({
    description: 'Academic level',
    example: 'UNDERGRADUATE'
  })
  @IsString()
  level: string;

  @ApiProperty({
    description: 'Number of credit hours enrolled',
    example: 15
  })
  @IsNumber()
  @Min(0)
  @Max(30)
  creditHours: number;

  @ApiProperty({
    description: 'Residency status',
    example: 'RESIDENT'
  })
  @IsString()
  residencyStatus: string;

  @ApiProperty({
    description: 'Enrollment status',
    example: 'FULL_TIME'
  })
  @IsString()
  enrollmentStatus: string;

  @ApiPropertyOptional({
    description: 'Housing selection',
    example: 'DORM_A'
  })
  @IsOptional()
  @IsString()
  housingSelection?: string;

  @ApiPropertyOptional({
    description: 'Meal plan selection',
    example: 'FULL_PLAN'
  })
  @IsOptional()
  @IsString()
  mealPlanSelection?: string;
}

export class CalculateFeesDto {
  @ApiProperty({
    description: 'Term ID for fee calculation',
    example: 'FALL_2025'
  })
  @IsString()
  termId: string;

  @ApiProperty({
    description: 'Student enrollment data',
    type: StudentEnrollmentDataDto
  })
  @ValidateNested()
  @Type(() => StudentEnrollmentDataDto)
  enrollmentData: StudentEnrollmentDataDto;

  @ApiPropertyOptional({
    description: 'Include projected fees for future terms',
    example: false,
    default: false
  })
  @IsOptional()
  @IsBoolean()
  includeProjected?: boolean;

  @ApiPropertyOptional({
    description: 'Apply early registration discounts',
    example: true,
    default: true
  })
  @IsOptional()
  @IsBoolean()
  applyEarlyDiscounts?: boolean;
}

export class BulkFeeUpdateDto {
  @ApiProperty({
    description: 'List of fee structure IDs to update',
    type: [String],
    example: ['fee_123', 'fee_456']
  })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  feeStructureIds: string[];

  @ApiProperty({
    description: 'Type of update to perform',
    enum: ['AMOUNT', 'SCHEDULE', 'APPLICABILITY', 'STATUS'],
    example: 'AMOUNT'
  })
  @IsEnum(['AMOUNT', 'SCHEDULE', 'APPLICABILITY', 'STATUS'])
  updateType: 'AMOUNT' | 'SCHEDULE' | 'APPLICABILITY' | 'STATUS';

  @ApiProperty({
    description: 'Update data',
    type: Object,
    example: { amount: 16000 }
  })
  @IsObject()
  updateData: Record<string, any>;

  @ApiProperty({
    description: 'Effective date for the update',
    example: '2025-01-01T00:00:00.000Z'
  })
  @IsDateString()
  effectiveDate: Date;

  @ApiProperty({
    description: 'Reason for the update',
    example: 'Annual tuition increase'
  })
  @IsString()
  @Length(1, 500)
  reason: string;
}

export class CreateFromTemplateDto {
  @ApiProperty({
    description: 'Template ID to use',
    example: 'template_undergraduate_standard'
  })
  @IsString()
  templateId: string;

  @ApiProperty({
    description: 'Variables to substitute in the template',
    type: Object,
    example: { program: 'Computer Science', baseAmount: 16000 }
  })
  @IsObject()
  variables: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Override effective date for all created fee structures',
    example: '2025-01-01T00:00:00.000Z'
  })
  @IsOptional()
  @IsDateString()
  effectiveDate?: Date;
}

// Response DTOs
export class FeeBreakdownItemDto {
  @ApiProperty({
    description: 'Fee structure ID',
    example: 'fee_tuition_undergraduate'
  })
  feeId: string;

  @ApiProperty({
    description: 'Fee name',
    example: 'Undergraduate Tuition'
  })
  name: string;

  @ApiProperty({
    description: 'Fee type',
    example: 'TUITION'
  })
  type: string;

  @ApiProperty({
    description: 'Base amount before calculations',
    example: 15000
  })
  baseAmount: number;

  @ApiProperty({
    description: 'Calculated amount after applying calculation method',
    example: 15000
  })
  calculatedAmount: number;

  @ApiPropertyOptional({
    description: 'Number of units (for per-unit fees)',
    example: 15
  })
  units?: number;

  @ApiPropertyOptional({
    description: 'Rate per unit (for per-unit fees)',
    example: 1000
  })
  rate?: number;

  @ApiPropertyOptional({
    description: 'Description of the fee',
    example: 'Per-semester tuition for undergraduate programs'
  })
  description?: string;
}

export class AppliedDiscountDto {
  @ApiProperty({
    description: 'Discount ID',
    example: 'discount_early_bird'
  })
  discountId: string;

  @ApiProperty({
    description: 'Discount name',
    example: 'Early Bird Discount'
  })
  name: string;

  @ApiProperty({
    description: 'Discount type',
    example: 'PERCENTAGE'
  })
  type: string;

  @ApiProperty({
    description: 'Discount value',
    example: 10
  })
  value: number;

  @ApiProperty({
    description: 'Amount discounted',
    example: 1500
  })
  discountAmount: number;

  @ApiProperty({
    description: 'Fees this discount was applied to',
    type: [String],
    example: ['fee_tuition_undergraduate']
  })
  appliedTo: string[];
}

export class PaymentInstallmentDto {
  @ApiProperty({
    description: 'Installment sequence number',
    example: 1
  })
  sequence: number;

  @ApiProperty({
    description: 'Amount due for this installment',
    example: 7500
  })
  amount: number;

  @ApiProperty({
    description: 'Due date for this installment',
    example: '2025-01-15T00:00:00.000Z'
  })
  dueDate: Date;

  @ApiProperty({
    description: 'Description of this installment',
    example: 'First Payment'
  })
  description: string;

  @ApiProperty({
    description: 'Whether this installment has been paid',
    example: false
  })
  isPaid: boolean;

  @ApiPropertyOptional({
    description: 'Amount paid for this installment',
    example: 0
  })
  paidAmount?: number;

  @ApiPropertyOptional({
    description: 'Date when this installment was paid',
    example: '2025-01-10T00:00:00.000Z'
  })
  paidDate?: Date;

  @ApiPropertyOptional({
    description: 'Late fee applied to this installment',
    example: 0
  })
  lateFee?: number;
}

export class FeeCalculationResultDto {
  @ApiProperty({
    description: 'Total amount due',
    example: 13500
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Base amount before discounts',
    example: 15000
  })
  baseAmount: number;

  @ApiProperty({
    description: 'Total discount amount',
    example: 1500
  })
  discountAmount: number;

  @ApiProperty({
    description: 'Breakdown of individual fees',
    type: [FeeBreakdownItemDto]
  })
  breakdown: FeeBreakdownItemDto[];

  @ApiProperty({
    description: 'Applied discounts',
    type: [AppliedDiscountDto]
  })
  applicableDiscounts: AppliedDiscountDto[];

  @ApiProperty({
    description: 'Payment schedule',
    type: [PaymentInstallmentDto]
  })
  paymentSchedule: PaymentInstallmentDto[];

  @ApiProperty({
    description: 'Due date for payment',
    example: '2025-01-15T00:00:00.000Z'
  })
  dueDate: Date;

  @ApiProperty({
    description: 'Currency code',
    example: 'USD'
  })
  currency: string;
}

export class AssessedFeeDto {
  @ApiProperty({
    description: 'Fee structure ID',
    example: 'fee_tuition_undergraduate'
  })
  feeStructureId: string;

  @ApiProperty({
    description: 'Fee name',
    example: 'Undergraduate Tuition'
  })
  name: string;

  @ApiProperty({
    description: 'Assessed amount',
    example: 15000
  })
  amount: number;

  @ApiProperty({
    description: 'Discount amount',
    example: 1500
  })
  discountAmount: number;

  @ApiProperty({
    description: 'Net amount after discounts',
    example: 13500
  })
  netAmount: number;

  @ApiProperty({
    description: 'Whether this fee has been paid',
    example: false
  })
  isPaid: boolean;

  @ApiProperty({
    description: 'Amount paid so far',
    example: 0
  })
  paidAmount: number;

  @ApiProperty({
    description: 'Due date for this fee',
    example: '2025-01-15T00:00:00.000Z'
  })
  dueDate: Date;
}

export class PaymentPlanDetailsDto {
  @ApiProperty({
    description: 'Payment plan ID',
    example: 'plan_installment_2'
  })
  planId: string;

  @ApiProperty({
    description: 'Installments in the payment plan',
    type: [PaymentInstallmentDto]
  })
  installments: PaymentInstallmentDto[];

  @ApiPropertyOptional({
    description: 'Setup fee for the payment plan',
    example: 25
  })
  setupFee?: number;

  @ApiPropertyOptional({
    description: 'Interest rate for the payment plan',
    example: 0
  })
  interestRate?: number;
}

export class StudentFeeAssessmentDto {
  @ApiProperty({
    description: 'Student ID',
    example: 'student_12345'
  })
  studentId: string;

  @ApiProperty({
    description: 'Term ID',
    example: 'FALL_2025'
  })
  termId: string;

  @ApiProperty({
    description: 'Assessment date',
    example: '2025-01-01T00:00:00.000Z'
  })
  assessmentDate: Date;

  @ApiProperty({
    description: 'Total amount assessed',
    example: 15000
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Amount paid so far',
    example: 0
  })
  paidAmount: number;

  @ApiProperty({
    description: 'Remaining balance',
    example: 15000
  })
  balanceAmount: number;

  @ApiProperty({
    description: 'Individual assessed fees',
    type: [AssessedFeeDto]
  })
  fees: AssessedFeeDto[];

  @ApiPropertyOptional({
    description: 'Payment plan details if applicable',
    type: PaymentPlanDetailsDto
  })
  paymentPlan?: PaymentPlanDetailsDto;

  @ApiProperty({
    description: 'Assessment status',
    enum: AssessmentStatus,
    example: AssessmentStatus.PENDING
  })
  status: AssessmentStatus;

  @ApiProperty({
    description: 'Due date for payment',
    example: '2025-01-15T00:00:00.000Z'
  })
  dueDate: Date;

  @ApiPropertyOptional({
    description: 'Additional notes',
    example: 'Early registration discount applied'
  })
  notes?: string;
}

export class FeeStructureResponseDto extends OmitType(CreateFeeStructureDto, [] as const) {
  @ApiProperty({
    description: 'Unique identifier for the fee structure',
    example: 'fee_tuition_undergraduate'
  })
  id: string;

  @ApiProperty({
    description: 'Creation timestamp',
    example: '2025-01-01T00:00:00.000Z'
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update timestamp',
    example: '2025-01-01T00:00:00.000Z'
  })
  updatedAt: Date;
}

export class BulkUpdateResultDto {
  @ApiProperty({
    description: 'Number of fee structures successfully updated',
    example: 5
  })
  updated: number;

  @ApiProperty({
    description: 'List of fee structure IDs that failed to update',
    type: [String],
    example: ['fee_456']
  })
  failed: string[];

  @ApiProperty({
    description: 'Detailed results for each fee structure',
    type: [Object],
    example: [
      { feeId: 'fee_123', status: 'success', data: {} },
      { feeId: 'fee_456', status: 'failed', error: 'Fee structure not found' }
    ]
  })
  results: any[];
}

export class FeeAnalyticsDto {
  @ApiProperty({
    description: 'Total revenue from fees',
    example: 2500000
  })
  totalRevenue: number;

  @ApiProperty({
    description: 'Revenue breakdown by fee type',
    type: Object,
    example: {
      'TUITION': 2000000,
      'TECHNOLOGY': 150000,
      'LABORATORY': 100000
    }
  })
  feeTypeBreakdown: Record<string, number>;

  @ApiProperty({
    description: 'Revenue breakdown by category',
    type: Object,
    example: {
      'ACADEMIC': 2100000,
      'SERVICES': 225000,
      'ACTIVITIES': 75000
    }
  })
  categoryBreakdown: Record<string, number>;

  @ApiProperty({
    description: 'Revenue trends over time',
    type: [Object],
    example: [
      { date: '2025-01-01T00:00:00.000Z', amount: 500000, count: 1200 }
    ]
  })
  trends: { date: Date; amount: number; count: number }[];

  @ApiProperty({
    description: 'Top performing fees by revenue',
    type: [Object],
    example: [
      { feeId: 'fee_tuition_undergraduate', name: 'Undergraduate Tuition', revenue: 1500000 }
    ]
  })
  topFees: { feeId: string; name: string; revenue: number }[];
}