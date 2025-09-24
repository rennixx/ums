import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { 
  IsString, 
  IsNotEmpty, 
  IsOptional, 
  IsBoolean, 
  IsNumber, 
  IsEnum, 
  IsDateString, 
  IsArray, 
  ValidateNested, 
  Min, 
  Max, 
  IsObject 
} from 'class-validator';

// Enums
export enum BillingFrequency {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  SEMESTER = 'SEMESTER',
  ANNUAL = 'ANNUAL',
  CUSTOM = 'CUSTOM'
}

export enum ReminderType {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PORTAL = 'PORTAL',
  ALL = 'ALL'
}

export enum LateFeeType {
  FIXED = 'FIXED',
  PERCENTAGE = 'PERCENTAGE'
}

export enum BillStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  VIEWED = 'VIEWED',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED'
}

export enum BillingRunStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export enum BulkOperationType {
  GENERATE = 'GENERATE',
  SEND = 'SEND',
  CANCEL = 'CANCEL',
  REGENERATE = 'REGENERATE'
}

export enum TemplateType {
  TUITION = 'TUITION',
  FEES = 'FEES',
  HOUSING = 'HOUSING',
  GENERAL = 'GENERAL',
  CUSTOM = 'CUSTOM'
}

export enum CustomFieldType {
  TEXT = 'TEXT',
  NUMBER = 'NUMBER',
  DATE = 'DATE',
  BOOLEAN = 'BOOLEAN'
}

export enum SendMethod {
  EMAIL = 'EMAIL',
  PORTAL = 'PORTAL',
  BOTH = 'BOTH'
}

// DTOs for Billing Cycle Management
export class ReminderScheduleDto {
  @ApiProperty({
    description: 'Days before due date to send reminder',
    minimum: 0,
    maximum: 365,
    example: 7
  })
  @IsNumber()
  @Min(0)
  @Max(365)
  daysBeforeDue: number;

  @ApiProperty({
    description: 'Type of reminder to send',
    enum: ReminderType,
    example: ReminderType.EMAIL
  })
  @IsEnum(ReminderType)
  reminderType: ReminderType;

  @ApiProperty({
    description: 'Template identifier for the reminder',
    example: 'reminder_7_days'
  })
  @IsString()
  @IsNotEmpty()
  template: string;

  @ApiProperty({
    description: 'Whether this reminder is enabled',
    example: true
  })
  @IsBoolean()
  isEnabled: boolean;
}

export class CompoundingRulesDto {
  @ApiProperty({
    description: 'Whether compounding is enabled',
    example: true
  })
  @IsBoolean()
  isEnabled: boolean;

  @ApiProperty({
    description: 'Interval in days for compounding',
    minimum: 1,
    example: 30
  })
  @IsNumber()
  @Min(1)
  intervalDays: number;

  @ApiPropertyOptional({
    description: 'Maximum number of compounds allowed',
    minimum: 1,
    example: 12
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxCompounds?: number;
}

export class LateFeeConfigurationDto {
  @ApiProperty({
    description: 'Whether late fees are enabled',
    example: true
  })
  @IsBoolean()
  isEnabled: boolean;

  @ApiProperty({
    description: 'Grace period in days before late fees apply',
    minimum: 0,
    example: 7
  })
  @IsNumber()
  @Min(0)
  gracePeriodDays: number;

  @ApiProperty({
    description: 'Type of late fee calculation',
    enum: LateFeeType,
    example: LateFeeType.FIXED
  })
  @IsEnum(LateFeeType)
  feeType: LateFeeType;

  @ApiProperty({
    description: 'Late fee amount (fixed dollar amount or percentage)',
    minimum: 0,
    example: 50
  })
  @IsNumber()
  @Min(0)
  feeAmount: number;

  @ApiPropertyOptional({
    description: 'Maximum late fee amount (for percentage-based fees)',
    minimum: 0,
    example: 500
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxLateFee?: number;

  @ApiPropertyOptional({
    description: 'Compounding rules for late fees',
    type: CompoundingRulesDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CompoundingRulesDto)
  compoundingRules?: CompoundingRulesDto;
}

export class ApplicableToDto {
  @ApiPropertyOptional({
    description: 'Fee types this billing cycle applies to',
    type: [String],
    example: ['TUITION', 'HOUSING']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  feeTypes?: string[];

  @ApiPropertyOptional({
    description: 'Programs this billing cycle applies to',
    type: [String],
    example: ['BS_CS', 'MS_EE']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  programs?: string[];

  @ApiPropertyOptional({
    description: 'Student statuses this billing cycle applies to',
    type: [String],
    example: ['FULL_TIME', 'PART_TIME']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  studentStatuses?: string[];
}

export class CreateBillingCycleDto {
  @ApiProperty({
    description: 'Name of the billing cycle',
    example: 'Fall Semester 2025'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Description of the billing cycle',
    example: 'Billing cycle for Fall 2025 semester'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Frequency of billing',
    enum: BillingFrequency,
    example: BillingFrequency.SEMESTER
  })
  @IsEnum(BillingFrequency)
  frequency: BillingFrequency;

  @ApiProperty({
    description: 'Day of month/period to generate bills',
    minimum: 1,
    maximum: 31,
    example: 1
  })
  @IsNumber()
  @Min(1)
  @Max(31)
  billGenerationDay: number;

  @ApiProperty({
    description: 'Due date for bills (relative format like "+30 days" or absolute date)',
    example: '+30 days'
  })
  @IsString()
  @IsNotEmpty()
  dueDate: string;

  @ApiPropertyOptional({
    description: 'Number of days from bill generation to due date',
    minimum: 1,
    example: 30
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  dueDateDays?: number;

  @ApiPropertyOptional({
    description: 'Whether this billing cycle is active',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Criteria for which entities this billing cycle applies to',
    type: ApplicableToDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ApplicableToDto)
  applicableTo?: ApplicableToDto;

  @ApiPropertyOptional({
    description: 'Whether bills should be automatically generated',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  autoGenerate?: boolean;

  @ApiPropertyOptional({
    description: 'Schedule for payment reminders',
    type: [ReminderScheduleDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReminderScheduleDto)
  reminderSchedule?: ReminderScheduleDto[];

  @ApiPropertyOptional({
    description: 'Configuration for late fees',
    type: LateFeeConfigurationDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LateFeeConfigurationDto)
  lateFeeConfig?: LateFeeConfigurationDto;
}

export class UpdateBillingCycleDto {
  @ApiPropertyOptional({
    description: 'Name of the billing cycle',
    example: 'Fall Semester 2025 (Updated)'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({
    description: 'Description of the billing cycle',
    example: 'Updated billing cycle for Fall 2025 semester'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Frequency of billing',
    enum: BillingFrequency
  })
  @IsOptional()
  @IsEnum(BillingFrequency)
  frequency?: BillingFrequency;

  @ApiPropertyOptional({
    description: 'Day of month/period to generate bills',
    minimum: 1,
    maximum: 31
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  billGenerationDay?: number;

  @ApiPropertyOptional({
    description: 'Due date for bills (relative format like "+30 days" or absolute date)'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  dueDate?: string;

  @ApiPropertyOptional({
    description: 'Number of days from bill generation to due date',
    minimum: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  dueDateDays?: number;

  @ApiPropertyOptional({
    description: 'Whether this billing cycle is active'
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Criteria for which entities this billing cycle applies to',
    type: ApplicableToDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ApplicableToDto)
  applicableTo?: ApplicableToDto;

  @ApiPropertyOptional({
    description: 'Whether bills should be automatically generated'
  })
  @IsOptional()
  @IsBoolean()
  autoGenerate?: boolean;

  @ApiPropertyOptional({
    description: 'Schedule for payment reminders',
    type: [ReminderScheduleDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReminderScheduleDto)
  reminderSchedule?: ReminderScheduleDto[];

  @ApiPropertyOptional({
    description: 'Configuration for late fees',
    type: LateFeeConfigurationDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LateFeeConfigurationDto)
  lateFeeConfig?: LateFeeConfigurationDto;
}

// DTOs for Bill Template Management
export class CustomFieldDto {
  @ApiProperty({
    description: 'Field name (used programmatically)',
    example: 'studentId'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Field label (displayed to users)',
    example: 'Student ID'
  })
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiProperty({
    description: 'Type of the custom field',
    enum: CustomFieldType,
    example: CustomFieldType.TEXT
  })
  @IsEnum(CustomFieldType)
  type: CustomFieldType;

  @ApiProperty({
    description: 'Whether this field is required',
    example: true
  })
  @IsBoolean()
  isRequired: boolean;

  @ApiPropertyOptional({
    description: 'Default value for the field',
    example: 'Enter student ID'
  })
  @IsOptional()
  defaultValue?: any;

  @ApiProperty({
    description: 'Position of the field in the template',
    minimum: 0,
    example: 1
  })
  @IsNumber()
  @Min(0)
  position: number;
}

export class TemplateStyleDto {
  @ApiProperty({
    description: 'Primary color for the template',
    example: '#003366'
  })
  @IsString()
  @IsNotEmpty()
  primaryColor: string;

  @ApiProperty({
    description: 'Secondary color for the template',
    example: '#0066CC'
  })
  @IsString()
  @IsNotEmpty()
  secondaryColor: string;

  @ApiProperty({
    description: 'Font family for the template',
    example: 'Arial'
  })
  @IsString()
  @IsNotEmpty()
  fontFamily: string;

  @ApiProperty({
    description: 'Font size for the template',
    minimum: 8,
    maximum: 72,
    example: 12
  })
  @IsNumber()
  @Min(8)
  @Max(72)
  fontSize: number;

  @ApiPropertyOptional({
    description: 'URL to the logo image',
    example: 'https://university.edu/logo.png'
  })
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiProperty({
    description: 'Whether to include university header',
    example: true
  })
  @IsBoolean()
  includeUniversityHeader: boolean;
}

export class CreateBillTemplateDto {
  @ApiProperty({
    description: 'Name of the bill template',
    example: 'Standard Tuition Bill'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Description of the template',
    example: 'Standard template for tuition billing'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Type of the template',
    enum: TemplateType,
    example: TemplateType.TUITION
  })
  @IsEnum(TemplateType)
  templateType: TemplateType;

  @ApiProperty({
    description: 'Header text for the bill',
    example: 'University Billing Statement'
  })
  @IsString()
  @IsNotEmpty()
  headerText: string;

  @ApiProperty({
    description: 'Footer text for the bill',
    example: 'Thank you for your payment'
  })
  @IsString()
  @IsNotEmpty()
  footerText: string;

  @ApiProperty({
    description: 'Payment instructions',
    example: 'Payment is due within 30 days of the bill date'
  })
  @IsString()
  @IsNotEmpty()
  paymentInstructions: string;

  @ApiProperty({
    description: 'Whether to include fee breakdown',
    example: true
  })
  @IsBoolean()
  includeBreakdown: boolean;

  @ApiProperty({
    description: 'Whether to include discount information',
    example: true
  })
  @IsBoolean()
  includeDiscounts: boolean;

  @ApiProperty({
    description: 'Whether to include payment plan information',
    example: true
  })
  @IsBoolean()
  includePaymentPlan: boolean;

  @ApiPropertyOptional({
    description: 'Custom fields for the template',
    type: [CustomFieldDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldDto)
  customFields?: CustomFieldDto[];

  @ApiProperty({
    description: 'Styling configuration for the template',
    type: TemplateStyleDto
  })
  @ValidateNested()
  @Type(() => TemplateStyleDto)
  styling: TemplateStyleDto;

  @ApiPropertyOptional({
    description: 'Whether this template is active',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateBillTemplateDto {
  @ApiPropertyOptional({
    description: 'Name of the bill template'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({
    description: 'Description of the template'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Type of the template',
    enum: TemplateType
  })
  @IsOptional()
  @IsEnum(TemplateType)
  templateType?: TemplateType;

  @ApiPropertyOptional({
    description: 'Header text for the bill'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  headerText?: string;

  @ApiPropertyOptional({
    description: 'Footer text for the bill'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  footerText?: string;

  @ApiPropertyOptional({
    description: 'Payment instructions'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  paymentInstructions?: string;

  @ApiPropertyOptional({
    description: 'Whether to include fee breakdown'
  })
  @IsOptional()
  @IsBoolean()
  includeBreakdown?: boolean;

  @ApiPropertyOptional({
    description: 'Whether to include discount information'
  })
  @IsOptional()
  @IsBoolean()
  includeDiscounts?: boolean;

  @ApiPropertyOptional({
    description: 'Whether to include payment plan information'
  })
  @IsOptional()
  @IsBoolean()
  includePaymentPlan?: boolean;

  @ApiPropertyOptional({
    description: 'Custom fields for the template',
    type: [CustomFieldDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldDto)
  customFields?: CustomFieldDto[];

  @ApiPropertyOptional({
    description: 'Styling configuration for the template',
    type: TemplateStyleDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TemplateStyleDto)
  styling?: TemplateStyleDto;

  @ApiPropertyOptional({
    description: 'Whether this template is active'
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// DTOs for Bill Generation and Management
export class BillingCriteriaDto {
  @ApiPropertyOptional({
    description: 'Specific student IDs to bill',
    type: [String],
    example: ['student_1', 'student_2']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  studentIds?: string[];

  @ApiPropertyOptional({
    description: 'Programs to include in billing',
    type: [String],
    example: ['BS_CS', 'MS_EE']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  programs?: string[];

  @ApiPropertyOptional({
    description: 'Student levels to include',
    type: [String],
    example: ['UNDERGRADUATE', 'GRADUATE']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  levels?: string[];

  @ApiPropertyOptional({
    description: 'Residency statuses to include',
    type: [String],
    example: ['RESIDENT', 'NON_RESIDENT']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  residencyStatus?: string[];

  @ApiPropertyOptional({
    description: 'Enrollment statuses to include',
    type: [String],
    example: ['FULL_TIME', 'PART_TIME']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  enrollmentStatus?: string[];

  @ApiPropertyOptional({
    description: 'Custom filters for advanced criteria',
    type: Object,
    example: { gpa: { min: 3.0 } }
  })
  @IsOptional()
  @IsObject()
  customFilters?: Record<string, any>;
}

export class BillGenerationOptionsDto {
  @ApiPropertyOptional({
    description: 'Template ID to use for bill generation',
    example: 'template_123'
  })
  @IsOptional()
  @IsString()
  templateId?: string;

  @ApiPropertyOptional({
    description: 'Whether this is a dry run (simulation only)',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;

  @ApiPropertyOptional({
    description: 'Whether to send bills immediately after generation',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  sendImmediately?: boolean;

  @ApiPropertyOptional({
    description: 'Custom due date override',
    example: '2025-02-15'
  })
  @IsOptional()
  @IsDateString()
  customDueDate?: string;
}

export class GenerateBillsDto {
  @ApiProperty({
    description: 'Billing cycle ID to use for generation',
    example: 'cycle_123'
  })
  @IsString()
  @IsNotEmpty()
  billingCycleId: string;

  @ApiProperty({
    description: 'Term ID for which to generate bills',
    example: 'FALL_2025'
  })
  @IsString()
  @IsNotEmpty()
  termId: string;

  @ApiProperty({
    description: 'Criteria for selecting students to bill',
    type: BillingCriteriaDto
  })
  @ValidateNested()
  @Type(() => BillingCriteriaDto)
  criteria: BillingCriteriaDto;

  @ApiPropertyOptional({
    description: 'Options for bill generation',
    type: BillGenerationOptionsDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BillGenerationOptionsDto)
  options?: BillGenerationOptionsDto;
}

export class SendBillDto {
  @ApiProperty({
    description: 'Method for sending the bill',
    enum: SendMethod,
    example: SendMethod.BOTH
  })
  @IsEnum(SendMethod)
  method: SendMethod;
}

export class ProcessPaymentDto {
  @ApiProperty({
    description: 'Payment amount',
    minimum: 0.01,
    example: 1500.00
  })
  @IsNumber()
  @Min(0.01)
  paymentAmount: number;

  @ApiProperty({
    description: 'Payment method used',
    example: 'CREDIT_CARD'
  })
  @IsString()
  @IsNotEmpty()
  paymentMethod: string;

  @ApiProperty({
    description: 'Payment reference or transaction ID',
    example: 'TXN_123456789'
  })
  @IsString()
  @IsNotEmpty()
  paymentReference: string;
}

// DTOs for Bulk Operations
export class BulkBillOptionsDto {
  @ApiPropertyOptional({
    description: 'Billing cycle ID for bulk operations',
    example: 'cycle_123'
  })
  @IsOptional()
  @IsString()
  billingCycleId?: string;

  @ApiPropertyOptional({
    description: 'Template ID for bulk operations',
    example: 'template_123'
  })
  @IsOptional()
  @IsString()
  templateId?: string;

  @ApiPropertyOptional({
    description: 'Due date for bulk operations',
    example: '2025-02-15'
  })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiPropertyOptional({
    description: 'Whether to send bills immediately',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  sendImmediately?: boolean;

  @ApiPropertyOptional({
    description: 'Whether to override existing bills',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  overrideExisting?: boolean;
}

export class BulkBillOperationDto {
  @ApiProperty({
    description: 'Type of bulk operation to perform',
    enum: BulkOperationType,
    example: BulkOperationType.GENERATE
  })
  @IsEnum(BulkOperationType)
  operationType: BulkOperationType;

  @ApiProperty({
    description: 'Criteria for selecting records',
    type: BillingCriteriaDto
  })
  @ValidateNested()
  @Type(() => BillingCriteriaDto)
  criteria: BillingCriteriaDto;

  @ApiProperty({
    description: 'Options for the bulk operation',
    type: BulkBillOptionsDto
  })
  @ValidateNested()
  @Type(() => BulkBillOptionsDto)
  options: BulkBillOptionsDto;
}

// DTOs for Filtering and Searching
export class BillFilterDto {
  @ApiPropertyOptional({
    description: 'Student ID to filter by',
    example: 'student_123'
  })
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiPropertyOptional({
    description: 'Term ID to filter by',
    example: 'FALL_2025'
  })
  @IsOptional()
  @IsString()
  termId?: string;

  @ApiPropertyOptional({
    description: 'Bill status to filter by',
    enum: BillStatus
  })
  @IsOptional()
  @IsEnum(BillStatus)
  status?: BillStatus;

  @ApiPropertyOptional({
    description: 'Billing cycle ID to filter by',
    example: 'cycle_123'
  })
  @IsOptional()
  @IsString()
  billingCycleId?: string;

  @ApiPropertyOptional({
    description: 'Start date for date range filter',
    example: '2025-01-01'
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for date range filter',
    example: '2025-12-31'
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Minimum bill amount',
    minimum: 0,
    example: 100
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minAmount?: number;

  @ApiPropertyOptional({
    description: 'Maximum bill amount',
    minimum: 0,
    example: 50000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxAmount?: number;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    minimum: 1,
    example: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    minimum: 1,
    maximum: 100,
    example: 20
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({
    description: 'Field to sort by',
    example: 'billDate'
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: ['asc', 'desc'],
    example: 'desc'
  })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class BillingCycleFilterDto {
  @ApiPropertyOptional({
    description: 'Search term for cycle name',
    example: 'Fall'
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by frequency',
    enum: BillingFrequency
  })
  @IsOptional()
  @IsEnum(BillingFrequency)
  frequency?: BillingFrequency;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    minimum: 1,
    example: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    minimum: 1,
    maximum: 100,
    example: 20
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class BillTemplateFilterDto {
  @ApiPropertyOptional({
    description: 'Search term for template name',
    example: 'Tuition'
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by template type',
    enum: TemplateType
  })
  @IsOptional()
  @IsEnum(TemplateType)
  templateType?: TemplateType;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    minimum: 1,
    example: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    minimum: 1,
    maximum: 100,
    example: 20
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}

// Response DTOs
export class BillingCycleResponseDto {
  @ApiProperty({ example: 'cycle_123' })
  id: string;

  @ApiProperty({ example: 'Fall Semester 2025' })
  name: string;

  @ApiPropertyOptional({ example: 'Billing cycle for Fall 2025 semester' })
  description?: string;

  @ApiProperty({ enum: BillingFrequency, example: BillingFrequency.SEMESTER })
  frequency: BillingFrequency;

  @ApiProperty({ example: 1 })
  billGenerationDay: number;

  @ApiProperty({ example: '+30 days' })
  dueDate: string;

  @ApiProperty({ example: 30 })
  dueDateDays: number;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ type: ApplicableToDto })
  applicableTo: ApplicableToDto;

  @ApiProperty({ example: true })
  autoGenerate: boolean;

  @ApiProperty({ type: [ReminderScheduleDto] })
  reminderSchedule: ReminderScheduleDto[];

  @ApiPropertyOptional({ type: LateFeeConfigurationDto })
  lateFeeConfig?: LateFeeConfigurationDto;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  updatedAt: Date;
}

export class BillTemplateResponseDto {
  @ApiProperty({ example: 'template_123' })
  id: string;

  @ApiProperty({ example: 'Standard Tuition Bill' })
  name: string;

  @ApiPropertyOptional({ example: 'Standard template for tuition billing' })
  description?: string;

  @ApiProperty({ enum: TemplateType, example: TemplateType.TUITION })
  templateType: TemplateType;

  @ApiProperty({ example: 'University Billing Statement' })
  headerText: string;

  @ApiProperty({ example: 'Thank you for your payment' })
  footerText: string;

  @ApiProperty({ example: 'Payment is due within 30 days of the bill date' })
  paymentInstructions: string;

  @ApiProperty({ example: true })
  includeBreakdown: boolean;

  @ApiProperty({ example: true })
  includeDiscounts: boolean;

  @ApiProperty({ example: true })
  includePaymentPlan: boolean;

  @ApiProperty({ type: [CustomFieldDto] })
  customFields: CustomFieldDto[];

  @ApiProperty({ type: TemplateStyleDto })
  styling: TemplateStyleDto;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  updatedAt: Date;
}

export class BillLineItemResponseDto {
  @ApiProperty({ example: 'line_123' })
  id: string;

  @ApiProperty({ example: 'fee_123' })
  feeStructureId: string;

  @ApiProperty({ example: 'Tuition - Fall 2025' })
  description: string;

  @ApiProperty({ example: 15 })
  quantity: number;

  @ApiProperty({ example: 850.00 })
  unitPrice: number;

  @ApiProperty({ example: 12750.00 })
  totalPrice: number;

  @ApiProperty({ example: 'TUITION' })
  category: string;

  @ApiProperty({ example: true })
  isRefundable: boolean;

  @ApiPropertyOptional({ type: Object })
  metadata?: Record<string, any>;
}

export class BillDiscountResponseDto {
  @ApiProperty({ example: 'discount_123' })
  id: string;

  @ApiProperty({ example: 'Academic Excellence Scholarship' })
  name: string;

  @ApiProperty({ enum: ['PERCENTAGE', 'FIXED_AMOUNT'], example: 'PERCENTAGE' })
  type: string;

  @ApiProperty({ example: 10 })
  value: number;

  @ApiProperty({ example: 1275.00 })
  discountAmount: number;

  @ApiProperty({ type: [String], example: ['line_123'] })
  appliedTo: string[];

  @ApiProperty({ type: Object })
  conditions: Record<string, any>;
}

export class InstallmentResponseDto {
  @ApiProperty({ example: 1 })
  sequence: number;

  @ApiProperty({ example: 5000.00 })
  amount: number;

  @ApiProperty({ example: '2025-02-15' })
  dueDate: Date;

  @ApiProperty({ example: false })
  isPaid: boolean;

  @ApiPropertyOptional({ example: '2025-02-10' })
  paidDate?: Date;

  @ApiPropertyOptional({ example: 5000.00 })
  paidAmount?: number;
}

export class PaymentPlanResponseDto {
  @ApiProperty({ example: 'plan_123' })
  planId: string;

  @ApiProperty({ example: 'Standard Payment Plan' })
  planName: string;

  @ApiProperty({ type: [InstallmentResponseDto] })
  installments: InstallmentResponseDto[];

  @ApiPropertyOptional({ example: 25.00 })
  setupFee?: number;

  @ApiPropertyOptional({ example: 0.5 })
  interestRate?: number;
}

export class LateFeeResponseDto {
  @ApiProperty({ example: 'late_123' })
  id: string;

  @ApiProperty({ example: 50.00 })
  amount: number;

  @ApiProperty({ example: '2025-02-20' })
  appliedDate: Date;

  @ApiProperty({ example: 5 })
  daysLate: number;

  @ApiProperty({ example: false })
  waived: boolean;

  @ApiPropertyOptional({ example: 'admin_123' })
  waivedBy?: string;

  @ApiPropertyOptional({ example: 'Student financial hardship' })
  waivedReason?: string;
}

export class BillResponseDto {
  @ApiProperty({ example: 'bill_123' })
  id: string;

  @ApiProperty({ example: 'BILL-202501-1234567890' })
  billNumber: string;

  @ApiProperty({ example: 'student_123' })
  studentId: string;

  @ApiProperty({ example: 'FALL_2025' })
  termId: string;

  @ApiProperty({ example: 'cycle_123' })
  billingCycleId: string;

  @ApiProperty({ example: 'template_123' })
  templateId: string;

  @ApiProperty({ example: '2025-01-15' })
  billDate: Date;

  @ApiProperty({ example: '2025-02-15' })
  dueDate: Date;

  @ApiProperty({ example: 15000.00 })
  totalAmount: number;

  @ApiProperty({ example: 5000.00 })
  paidAmount: number;

  @ApiProperty({ example: 10000.00 })
  balanceAmount: number;

  @ApiProperty({ enum: BillStatus, example: BillStatus.SENT })
  status: BillStatus;

  @ApiProperty({ type: [BillLineItemResponseDto] })
  lineItems: BillLineItemResponseDto[];

  @ApiProperty({ type: [BillDiscountResponseDto] })
  discounts: BillDiscountResponseDto[];

  @ApiPropertyOptional({ type: PaymentPlanResponseDto })
  paymentPlan?: PaymentPlanResponseDto;

  @ApiProperty({ type: [LateFeeResponseDto] })
  lateFees: LateFeeResponseDto[];

  @ApiPropertyOptional({ example: 'Special billing notes' })
  notes?: string;

  @ApiProperty({ type: Object })
  metadata: Record<string, any>;

  @ApiPropertyOptional({ example: '2025-01-16T09:00:00Z' })
  sentAt?: Date;

  @ApiPropertyOptional({ example: '2025-01-16T14:30:00Z' })
  viewedAt?: Date;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  updatedAt: Date;
}

export class BillingErrorResponseDto {
  @ApiProperty({ example: 'student_123' })
  studentId: string;

  @ApiProperty({ example: 'GENERATION_ERROR' })
  errorType: string;

  @ApiProperty({ example: 'Fee structure not found for program' })
  errorMessage: string;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  timestamp: Date;
}

export class BillingRunSummaryResponseDto {
  @ApiProperty({ example: 2500 })
  totalStudents: number;

  @ApiProperty({ example: 2450 })
  billsGenerated: number;

  @ApiProperty({ example: 36750000 })
  totalAmount: number;

  @ApiProperty({ example: 50 })
  errors: number;

  @ApiProperty({ example: 0 })
  processing: number;

  @ApiProperty({ example: 2450 })
  completed: number;
}

export class BillingRunResponseDto {
  @ApiProperty({ example: 'run_123' })
  id: string;

  @ApiProperty({ example: 'Fall 2025 Billing Run' })
  name: string;

  @ApiPropertyOptional({ example: 'Automated billing for Fall 2025 semester' })
  description?: string;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  runDate: Date;

  @ApiProperty({ example: 'cycle_123' })
  billingCycleId: string;

  @ApiProperty({ example: 'FALL_2025' })
  termId: string;

  @ApiProperty({ type: BillingCriteriaDto })
  criteria: BillingCriteriaDto;

  @ApiProperty({ type: BillingRunSummaryResponseDto })
  summary: BillingRunSummaryResponseDto;

  @ApiProperty({ enum: BillingRunStatus, example: BillingRunStatus.COMPLETED })
  status: BillingRunStatus;

  @ApiProperty({ type: [BillingErrorResponseDto] })
  errors: BillingErrorResponseDto[];

  @ApiProperty({ example: 'admin_123' })
  createdBy: string;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  createdAt: Date;

  @ApiPropertyOptional({ example: '2025-01-15T11:30:00Z' })
  completedAt?: Date;
}

export class BulkOperationResultDto {
  @ApiProperty({ example: 100 })
  processed: number;

  @ApiProperty({ example: 95 })
  successful: number;

  @ApiProperty({ type: [BillingErrorResponseDto] })
  errors: BillingErrorResponseDto[];
}

export class LateFeeApplicationResultDto {
  @ApiProperty({ example: 25 })
  processed: number;

  @ApiProperty({ example: 1250.00 })
  totalFees: number;

  @ApiProperty({ type: [String], example: ['Error processing bill BILL-123: Student not found'] })
  errors: string[];
}

export class BillAnalyticsTrendDto {
  @ApiProperty({ example: '2025-01-01' })
  date: Date;

  @ApiProperty({ example: 1200 })
  billsGenerated: number;

  @ApiProperty({ example: 18000000 })
  totalAmount: number;

  @ApiProperty({ example: 14400000 })
  paidAmount: number;
}

export class BillAnalyticsCategoryDto {
  @ApiProperty({ example: 'TUITION' })
  category: string;

  @ApiProperty({ example: 50000000 })
  amount: number;

  @ApiProperty({ example: 66.7 })
  percentage: number;
}

export class BillAnalyticsResponseDto {
  @ApiProperty({ example: 5000 })
  totalBills: number;

  @ApiProperty({ example: 75000000 })
  totalAmount: number;

  @ApiProperty({ example: 60000000 })
  paidAmount: number;

  @ApiProperty({ example: 15000000 })
  outstandingAmount: number;

  @ApiProperty({ example: 2000000 })
  overdueAmount: number;

  @ApiProperty({ example: 80.0 })
  collectionRate: number;

  @ApiProperty({ example: 15 })
  averagePaymentTime: number;

  @ApiProperty({ type: Object, example: { 'PAID': 3500, 'PARTIALLY_PAID': 800 } })
  statusBreakdown: Record<string, number>;

  @ApiProperty({ type: [BillAnalyticsTrendDto] })
  trends: BillAnalyticsTrendDto[];

  @ApiProperty({ type: [BillAnalyticsCategoryDto] })
  topCategories: BillAnalyticsCategoryDto[];
}

export class PaginatedResponseDto<T> {
  @ApiProperty()
  data: T[];

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 100 })
  total: number;

  @ApiProperty({ example: 5 })
  pages: number;
}

export class PaginatedBillsResponseDto extends PaginatedResponseDto<BillResponseDto> {
  @ApiProperty({ type: [BillResponseDto] })
  data: BillResponseDto[];
}

export class PaginatedBillingCyclesResponseDto extends PaginatedResponseDto<BillingCycleResponseDto> {
  @ApiProperty({ type: [BillingCycleResponseDto] })
  data: BillingCycleResponseDto[];
}

export class PaginatedBillTemplatesResponseDto extends PaginatedResponseDto<BillTemplateResponseDto> {
  @ApiProperty({ type: [BillTemplateResponseDto] })
  data: BillTemplateResponseDto[];
}