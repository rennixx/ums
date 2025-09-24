import { IsString, IsNotEmpty, IsArray, IsOptional, IsNumber, IsBoolean, IsDateString, ValidateNested, IsEnum, Min, Max, IsDecimal, Length } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Enums
export enum BenefitType {
  HEALTH = 'health',
  DENTAL = 'dental',
  VISION = 'vision',
  LIFE_INSURANCE = 'life_insurance',
  DISABILITY_SHORT = 'disability_short',
  DISABILITY_LONG = 'disability_long',
  RETIREMENT_401K = 'retirement_401k',
  HSA = 'hsa',
  FSA = 'fsa',
}

export enum CoverageLevel {
  EMPLOYEE_ONLY = 'employee_only',
  EMPLOYEE_SPOUSE = 'employee_spouse',
  EMPLOYEE_CHILDREN = 'employee_children',
  FAMILY = 'family',
}

export enum EnrollmentStatus {
  ELIGIBLE = 'eligible',
  ENROLLED = 'enrolled',
  WAIVED = 'waived',
  PENDING = 'pending',
  TERMINATED = 'terminated',
  COBRA = 'cobra',
}

export enum EnrollmentPeriodType {
  OPEN_ENROLLMENT = 'open_enrollment',
  NEW_HIRE = 'new_hire',
  QUALIFYING_EVENT = 'qualifying_event',
  SPECIAL_ENROLLMENT = 'special_enrollment',
}

export enum QualifyingEventType {
  MARRIAGE = 'marriage',
  DIVORCE = 'divorce',
  BIRTH_ADOPTION = 'birth_adoption',
  DEATH = 'death',
  LOSS_OTHER_COVERAGE = 'loss_other_coverage',
  JOB_CHANGE = 'job_change',
  LOSS_OF_INCOME = 'loss_of_income',
}

export enum PayrollFrequency {
  WEEKLY = 'weekly',
  BI_WEEKLY = 'bi_weekly',
  SEMI_MONTHLY = 'semi_monthly',
  MONTHLY = 'monthly',
}

export enum DependentRelationship {
  SPOUSE = 'spouse',
  CHILD = 'child',
  DOMESTIC_PARTNER = 'domestic_partner',
  STEP_CHILD = 'step_child',
  ADOPTED_CHILD = 'adopted_child',
}

// Benefit Provider DTOs
export class CreateBenefitProviderDto {
  @ApiProperty({ description: 'Provider name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Contact person name' })
  @IsString()
  @IsNotEmpty()
  contactName: string;

  @ApiProperty({ description: 'Contact person title' })
  @IsString()
  @IsNotEmpty()
  contactTitle: string;

  @ApiProperty({ description: 'Contact email' })
  @IsString()
  @IsNotEmpty()
  contactEmail: string;

  @ApiProperty({ description: 'Contact phone' })
  @IsString()
  @IsNotEmpty()
  contactPhone: string;

  @ApiProperty({ description: 'Customer service phone' })
  @IsString()
  @IsNotEmpty()
  customerServicePhone: string;

  @ApiProperty({ description: 'Customer service email' })
  @IsString()
  @IsNotEmpty()
  customerServiceEmail: string;

  @ApiPropertyOptional({ description: 'Website URL' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiProperty({ description: 'Street address line 1' })
  @IsString()
  @IsNotEmpty()
  street1: string;

  @ApiPropertyOptional({ description: 'Street address line 2' })
  @IsOptional()
  @IsString()
  street2?: string;

  @ApiProperty({ description: 'City' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ description: 'State' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ description: 'ZIP code' })
  @IsString()
  @IsNotEmpty()
  zipCode: string;

  @ApiPropertyOptional({ description: 'Country', default: 'US' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ description: 'Contract number' })
  @IsString()
  @IsNotEmpty()
  contractNumber: string;

  @ApiProperty({ description: 'Contract effective date' })
  @IsDateString()
  effectiveDate: string;

  @ApiProperty({ description: 'Contract renewal date' })
  @IsDateString()
  renewalDate: string;

  @ApiPropertyOptional({ description: 'Contract termination date' })
  @IsOptional()
  @IsDateString()
  terminationDate?: string;

  @ApiPropertyOptional({ description: 'Auto renewal enabled', default: true })
  @IsOptional()
  @IsBoolean()
  autoRenewal?: boolean;
}

export class UpdateBenefitProviderDto {
  @ApiPropertyOptional({ description: 'Provider name' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({ description: 'Contact person name' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  contactName?: string;

  @ApiPropertyOptional({ description: 'Contact person title' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  contactTitle?: string;

  @ApiPropertyOptional({ description: 'Contact email' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  contactEmail?: string;

  @ApiPropertyOptional({ description: 'Contact phone' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  contactPhone?: string;

  @ApiPropertyOptional({ description: 'Customer service phone' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  customerServicePhone?: string;

  @ApiPropertyOptional({ description: 'Customer service email' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  customerServiceEmail?: string;

  @ApiPropertyOptional({ description: 'Website URL' })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional({ description: 'Street address line 1' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  street1?: string;

  @ApiPropertyOptional({ description: 'Street address line 2' })
  @IsOptional()
  @IsString()
  street2?: string;

  @ApiPropertyOptional({ description: 'City' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  city?: string;

  @ApiPropertyOptional({ description: 'State' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  state?: string;

  @ApiPropertyOptional({ description: 'ZIP code' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  zipCode?: string;

  @ApiPropertyOptional({ description: 'Country' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Contract number' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  contractNumber?: string;

  @ApiPropertyOptional({ description: 'Contract effective date' })
  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @ApiPropertyOptional({ description: 'Contract renewal date' })
  @IsOptional()
  @IsDateString()
  renewalDate?: string;

  @ApiPropertyOptional({ description: 'Contract termination date' })
  @IsOptional()
  @IsDateString()
  terminationDate?: string;

  @ApiPropertyOptional({ description: 'Auto renewal enabled' })
  @IsOptional()
  @IsBoolean()
  autoRenewal?: boolean;

  @ApiPropertyOptional({ description: 'Active status' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// Benefit Plan DTOs
export class CreateBenefitPlanDto {
  @ApiProperty({ description: 'Plan name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Plan description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Benefit type', enum: BenefitType })
  @IsEnum(BenefitType)
  type: BenefitType;

  @ApiPropertyOptional({ description: 'Plan summary' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: 'Structured benefit details' })
  @IsOptional()
  benefits?: any;

  @ApiPropertyOptional({ description: 'Plan exclusions' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  exclusions?: string[];

  @ApiPropertyOptional({ description: 'Plan limitations' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  limitations?: string[];

  @ApiPropertyOptional({ description: 'Waiting period in days', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  waitingPeriodDays?: number;

  @ApiPropertyOptional({ description: 'Employer contribution percentage', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  employerContributionPct?: number;

  @ApiPropertyOptional({ description: 'Employee contribution percentage', default: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  employeeContributionPct?: number;

  @ApiProperty({ description: 'Plan effective date' })
  @IsDateString()
  effectiveDate: string;

  @ApiPropertyOptional({ description: 'Plan termination date' })
  @IsOptional()
  @IsDateString()
  terminationDate?: string;

  @ApiProperty({ description: 'Plan year' })
  @IsNumber()
  @Min(2020)
  planYear: number;

  @ApiPropertyOptional({ description: 'Enrollment deadline' })
  @IsOptional()
  @IsDateString()
  enrollmentDeadline?: string;

  @ApiProperty({ description: 'Provider ID' })
  @IsString()
  @IsNotEmpty()
  providerId: string;
}

export class UpdateBenefitPlanDto {
  @ApiPropertyOptional({ description: 'Plan name' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({ description: 'Plan description' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ApiPropertyOptional({ description: 'Benefit type', enum: BenefitType })
  @IsOptional()
  @IsEnum(BenefitType)
  type?: BenefitType;

  @ApiPropertyOptional({ description: 'Plan summary' })
  @IsOptional()
  @IsString()
  summary?: string;

  @ApiPropertyOptional({ description: 'Structured benefit details' })
  @IsOptional()
  benefits?: any;

  @ApiPropertyOptional({ description: 'Plan exclusions' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  exclusions?: string[];

  @ApiPropertyOptional({ description: 'Plan limitations' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  limitations?: string[];

  @ApiPropertyOptional({ description: 'Waiting period in days' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  waitingPeriodDays?: number;

  @ApiPropertyOptional({ description: 'Employer contribution percentage' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  employerContributionPct?: number;

  @ApiPropertyOptional({ description: 'Employee contribution percentage' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  employeeContributionPct?: number;

  @ApiPropertyOptional({ description: 'Plan effective date' })
  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @ApiPropertyOptional({ description: 'Plan termination date' })
  @IsOptional()
  @IsDateString()
  terminationDate?: string;

  @ApiPropertyOptional({ description: 'Plan year' })
  @IsOptional()
  @IsNumber()
  @Min(2020)
  planYear?: number;

  @ApiPropertyOptional({ description: 'Enrollment deadline' })
  @IsOptional()
  @IsDateString()
  enrollmentDeadline?: string;

  @ApiPropertyOptional({ description: 'Active status' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// Coverage Option DTOs
export class CreateCoverageOptionDto {
  @ApiProperty({ description: 'Coverage level', enum: CoverageLevel })
  @IsEnum(CoverageLevel)
  level: CoverageLevel;

  @ApiProperty({ description: 'Employee cost per period' })
  @IsNotEmpty()
  @Transform(({ value }) => parseFloat(value))
  employeeCost: number;

  @ApiProperty({ description: 'Employer cost per period' })
  @IsNotEmpty()
  @Transform(({ value }) => parseFloat(value))
  employerCost: number;

  @ApiProperty({ description: 'Total cost per period' })
  @IsNotEmpty()
  @Transform(({ value }) => parseFloat(value))
  totalCost: number;

  @ApiPropertyOptional({ description: 'Payroll frequency', enum: PayrollFrequency, default: 'bi_weekly' })
  @IsOptional()
  @IsEnum(PayrollFrequency)
  payrollFrequency?: PayrollFrequency;
}

export class UpdateCoverageOptionDto {
  @ApiPropertyOptional({ description: 'Coverage level', enum: CoverageLevel })
  @IsOptional()
  @IsEnum(CoverageLevel)
  level?: CoverageLevel;

  @ApiPropertyOptional({ description: 'Employee cost per period' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  employeeCost?: number;

  @ApiPropertyOptional({ description: 'Employer cost per period' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  employerCost?: number;

  @ApiPropertyOptional({ description: 'Total cost per period' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  totalCost?: number;

  @ApiPropertyOptional({ description: 'Payroll frequency', enum: PayrollFrequency })
  @IsOptional()
  @IsEnum(PayrollFrequency)
  payrollFrequency?: PayrollFrequency;

  @ApiPropertyOptional({ description: 'Available status' })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}

// Eligibility Rule DTOs
export class CreateEligibilityRuleDto {
  @ApiProperty({ description: 'Rule description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ description: 'Required employment statuses' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employmentStatus?: string[];

  @ApiPropertyOptional({ description: 'Required employment types' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employmentType?: string[];

  @ApiPropertyOptional({ description: 'Minimum hours per week' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minHoursPerWeek?: number;

  @ApiPropertyOptional({ description: 'Minimum length of service in days' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minLengthOfService?: number;

  @ApiPropertyOptional({ description: 'Eligible departments' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @ApiPropertyOptional({ description: 'Eligible job classifications' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  jobClassifications?: string[];

  @ApiPropertyOptional({ description: 'Rule exceptions' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  exceptions?: string[];
}

// Enrollment DTOs
export class CreateBenefitEnrollmentDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Benefit plan ID' })
  @IsString()
  @IsNotEmpty()
  benefitPlanId: string;

  @ApiProperty({ description: 'Coverage level', enum: CoverageLevel })
  @IsEnum(CoverageLevel)
  coverageLevel: CoverageLevel;

  @ApiProperty({ description: 'Enrollment effective date' })
  @IsDateString()
  effectiveDate: string;

  @ApiPropertyOptional({ description: 'Enrollment termination date' })
  @IsOptional()
  @IsDateString()
  terminationDate?: string;

  @ApiProperty({ description: 'Employee cost per period' })
  @Transform(({ value }) => parseFloat(value))
  employeeCost: number;

  @ApiProperty({ description: 'Employer cost per period' })
  @Transform(({ value }) => parseFloat(value))
  employerCost: number;

  @ApiProperty({ description: 'Payroll deduction amount' })
  @Transform(({ value }) => parseFloat(value))
  payrollDeduction: number;

  @ApiPropertyOptional({ description: 'Payroll frequency', enum: PayrollFrequency, default: 'bi_weekly' })
  @IsOptional()
  @IsEnum(PayrollFrequency)
  payrollFrequency?: PayrollFrequency;

  @ApiPropertyOptional({ description: 'Waiver reason (if waiving coverage)' })
  @IsOptional()
  @IsString()
  waiverReason?: string;

  @ApiPropertyOptional({ description: 'Other coverage source (if waiving)' })
  @IsOptional()
  @IsString()
  otherCoverageSource?: string;

  @ApiPropertyOptional({ description: 'Waiver credit amount' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  waiverCredit?: number;

  @ApiProperty({ description: 'User who processed enrollment' })
  @IsString()
  @IsNotEmpty()
  enrolledBy: string;

  @ApiPropertyOptional({ description: 'Enrollment period ID' })
  @IsOptional()
  @IsString()
  enrollmentPeriodId?: string;
}

export class UpdateBenefitEnrollmentDto {
  @ApiPropertyOptional({ description: 'Coverage level', enum: CoverageLevel })
  @IsOptional()
  @IsEnum(CoverageLevel)
  coverageLevel?: CoverageLevel;

  @ApiPropertyOptional({ description: 'Enrollment status', enum: EnrollmentStatus })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({ description: 'Enrollment effective date' })
  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @ApiPropertyOptional({ description: 'Enrollment termination date' })
  @IsOptional()
  @IsDateString()
  terminationDate?: string;

  @ApiPropertyOptional({ description: 'Employee cost per period' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  employeeCost?: number;

  @ApiPropertyOptional({ description: 'Employer cost per period' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  employerCost?: number;

  @ApiPropertyOptional({ description: 'Payroll deduction amount' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  payrollDeduction?: number;

  @ApiPropertyOptional({ description: 'Payroll frequency', enum: PayrollFrequency })
  @IsOptional()
  @IsEnum(PayrollFrequency)
  payrollFrequency?: PayrollFrequency;

  @ApiPropertyOptional({ description: 'Waiver reason' })
  @IsOptional()
  @IsString()
  waiverReason?: string;

  @ApiPropertyOptional({ description: 'Other coverage source' })
  @IsOptional()
  @IsString()
  otherCoverageSource?: string;

  @ApiPropertyOptional({ description: 'Waiver credit amount' })
  @IsOptional()
  @Transform(({ value }) => parseFloat(value))
  waiverCredit?: number;
}

// Enrollment Period DTOs
export class CreateEnrollmentPeriodDto {
  @ApiProperty({ description: 'Period name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Enrollment period type', enum: EnrollmentPeriodType })
  @IsEnum(EnrollmentPeriodType)
  type: EnrollmentPeriodType;

  @ApiProperty({ description: 'Period start date' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'Period end date' })
  @IsDateString()
  endDate: string;

  @ApiProperty({ description: 'Coverage effective date' })
  @IsDateString()
  effectiveDate: string;

  @ApiProperty({ description: 'Period description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ description: 'Qualifying event type', enum: QualifyingEventType })
  @IsOptional()
  @IsEnum(QualifyingEventType)
  qualifyingEventType?: QualifyingEventType;

  @ApiPropertyOptional({ description: 'Qualifying event date' })
  @IsOptional()
  @IsDateString()
  qualifyingEventDate?: string;
}

export class UpdateEnrollmentPeriodDto {
  @ApiPropertyOptional({ description: 'Period name' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({ description: 'Enrollment period type', enum: EnrollmentPeriodType })
  @IsOptional()
  @IsEnum(EnrollmentPeriodType)
  type?: EnrollmentPeriodType;

  @ApiPropertyOptional({ description: 'Period start date' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Period end date' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Coverage effective date' })
  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @ApiPropertyOptional({ description: 'Period description' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ApiPropertyOptional({ description: 'Qualifying event type', enum: QualifyingEventType })
  @IsOptional()
  @IsEnum(QualifyingEventType)
  qualifyingEventType?: QualifyingEventType;

  @ApiPropertyOptional({ description: 'Qualifying event date' })
  @IsOptional()
  @IsDateString()
  qualifyingEventDate?: string;

  @ApiPropertyOptional({ description: 'Active status' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// Dependent DTOs
export class CreateDependentDto {
  @ApiProperty({ description: 'First name' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ description: 'Last name' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ description: 'Date of birth' })
  @IsDateString()
  dateOfBirth: string;

  @ApiPropertyOptional({ description: 'Social Security Number' })
  @IsOptional()
  @IsString()
  ssn?: string;

  @ApiProperty({ description: 'Gender' })
  @IsString()
  @IsNotEmpty()
  gender: string;

  @ApiProperty({ description: 'Relationship to employee', enum: DependentRelationship })
  @IsEnum(DependentRelationship)
  relationship: DependentRelationship;

  @ApiPropertyOptional({ description: 'Street address line 1' })
  @IsOptional()
  @IsString()
  street1?: string;

  @ApiPropertyOptional({ description: 'Street address line 2' })
  @IsOptional()
  @IsString()
  street2?: string;

  @ApiPropertyOptional({ description: 'City' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'State' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ description: 'ZIP code' })
  @IsOptional()
  @IsString()
  zipCode?: string;

  @ApiPropertyOptional({ description: 'Country', default: 'US' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Disabled status', default: false })
  @IsOptional()
  @IsBoolean()
  isDisabled?: boolean;

  @ApiPropertyOptional({ description: 'Student status', default: false })
  @IsOptional()
  @IsBoolean()
  isStudent?: boolean;

  @ApiPropertyOptional({ description: 'Student status end date' })
  @IsOptional()
  @IsDateString()
  studentEndDate?: string;

  @ApiProperty({ description: 'Coverage start date' })
  @IsDateString()
  coverageStartDate: string;

  @ApiPropertyOptional({ description: 'Coverage end date' })
  @IsOptional()
  @IsDateString()
  coverageEndDate?: string;
}

export class UpdateDependentDto {
  @ApiPropertyOptional({ description: 'First name' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  firstName?: string;

  @ApiPropertyOptional({ description: 'Last name' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  lastName?: string;

  @ApiPropertyOptional({ description: 'Date of birth' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ description: 'Social Security Number' })
  @IsOptional()
  @IsString()
  ssn?: string;

  @ApiPropertyOptional({ description: 'Gender' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  gender?: string;

  @ApiPropertyOptional({ description: 'Relationship to employee', enum: DependentRelationship })
  @IsOptional()
  @IsEnum(DependentRelationship)
  relationship?: DependentRelationship;

  @ApiPropertyOptional({ description: 'Street address line 1' })
  @IsOptional()
  @IsString()
  street1?: string;

  @ApiPropertyOptional({ description: 'Street address line 2' })
  @IsOptional()
  @IsString()
  street2?: string;

  @ApiPropertyOptional({ description: 'City' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'State' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({ description: 'ZIP code' })
  @IsOptional()
  @IsString()
  zipCode?: string;

  @ApiPropertyOptional({ description: 'Country' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Disabled status' })
  @IsOptional()
  @IsBoolean()
  isDisabled?: boolean;

  @ApiPropertyOptional({ description: 'Student status' })
  @IsOptional()
  @IsBoolean()
  isStudent?: boolean;

  @ApiPropertyOptional({ description: 'Student status end date' })
  @IsOptional()
  @IsDateString()
  studentEndDate?: string;

  @ApiPropertyOptional({ description: 'Coverage start date' })
  @IsOptional()
  @IsDateString()
  coverageStartDate?: string;

  @ApiPropertyOptional({ description: 'Coverage end date' })
  @IsOptional()
  @IsDateString()
  coverageEndDate?: string;

  @ApiPropertyOptional({ description: 'Verified status' })
  @IsOptional()
  @IsBoolean()
  verified?: boolean;

  @ApiPropertyOptional({ description: 'Verification date' })
  @IsOptional()
  @IsDateString()
  verificationDate?: string;

  @ApiPropertyOptional({ description: 'Active status' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// Beneficiary DTOs
export class CreateBeneficiaryDto {
  @ApiProperty({ description: 'Beneficiary name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Relationship to employee' })
  @IsString()
  @IsNotEmpty()
  relationship: string;

  @ApiProperty({ description: 'Benefit percentage' })
  @IsNumber()
  @Min(0)
  @Max(100)
  percentage: number;

  @ApiPropertyOptional({ description: 'Primary beneficiary', default: false })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @ApiPropertyOptional({ description: 'Contingent beneficiary', default: false })
  @IsOptional()
  @IsBoolean()
  contingent?: boolean;

  @ApiProperty({ description: 'Street address line 1' })
  @IsString()
  @IsNotEmpty()
  street1: string;

  @ApiPropertyOptional({ description: 'Street address line 2' })
  @IsOptional()
  @IsString()
  street2?: string;

  @ApiProperty({ description: 'City' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ description: 'State' })
  @IsString()
  @IsNotEmpty()
  state: string;

  @ApiProperty({ description: 'ZIP code' })
  @IsString()
  @IsNotEmpty()
  zipCode: string;

  @ApiPropertyOptional({ description: 'Country', default: 'US' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Phone number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Email address' })
  @IsOptional()
  @IsString()
  email?: string;
}

export class UpdateBeneficiaryDto {
  @ApiPropertyOptional({ description: 'Beneficiary name' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiPropertyOptional({ description: 'Relationship to employee' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  relationship?: string;

  @ApiPropertyOptional({ description: 'Benefit percentage' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  percentage?: number;

  @ApiPropertyOptional({ description: 'Primary beneficiary' })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @ApiPropertyOptional({ description: 'Contingent beneficiary' })
  @IsOptional()
  @IsBoolean()
  contingent?: boolean;

  @ApiPropertyOptional({ description: 'Street address line 1' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  street1?: string;

  @ApiPropertyOptional({ description: 'Street address line 2' })
  @IsOptional()
  @IsString()
  street2?: string;

  @ApiPropertyOptional({ description: 'City' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  city?: string;

  @ApiPropertyOptional({ description: 'State' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  state?: string;

  @ApiPropertyOptional({ description: 'ZIP code' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  zipCode?: string;

  @ApiPropertyOptional({ description: 'Country' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiPropertyOptional({ description: 'Phone number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Email address' })
  @IsOptional()
  @IsString()
  email?: string;
}

// Election DTOs
export class CreateBenefitElectionDto {
  @ApiProperty({ description: 'Election category' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ description: 'Election option' })
  @IsString()
  @IsNotEmpty()
  option: string;

  @ApiProperty({ description: 'Election value' })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiProperty({ description: 'Effective date' })
  @IsDateString()
  effectiveDate: string;
}

// Query DTOs
export class BenefitQueryDto {
  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiPropertyOptional({ description: 'Search term' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Filter by type', enum: BenefitType })
  @IsOptional()
  @IsEnum(BenefitType)
  type?: BenefitType;

  @ApiPropertyOptional({ description: 'Filter by active status' })
  @IsOptional()
  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Sort field' })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({ description: 'Sort order', enum: ['asc', 'desc'] })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'asc';
}

export class EnrollmentQueryDto extends BenefitQueryDto {
  @ApiPropertyOptional({ description: 'Filter by employee ID' })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ description: 'Filter by enrollment status', enum: EnrollmentStatus })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({ description: 'Filter by plan type', enum: BenefitType })
  @IsOptional()
  @IsEnum(BenefitType)
  planType?: BenefitType;

  @ApiPropertyOptional({ description: 'Filter by effective date (from)' })
  @IsOptional()
  @IsDateString()
  effectiveDateFrom?: string;

  @ApiPropertyOptional({ description: 'Filter by effective date (to)' })
  @IsOptional()
  @IsDateString()
  effectiveDateTo?: string;
}

// Response DTOs
export class BenefitStatementDto {
  @ApiProperty({ description: 'Statement period start' })
  periodStart: string;

  @ApiProperty({ description: 'Statement period end' })
  periodEnd: string;

  @ApiProperty({ description: 'Employee enrollments' })
  enrollments: any[];

  @ApiProperty({ description: 'Total employee costs' })
  totalEmployeeCosts: number;

  @ApiProperty({ description: 'Total employer costs' })
  totalEmployerCosts: number;

  @ApiProperty({ description: 'Coverage summary' })
  coverageSummary: any[];
}

export class EligibilityCheckDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Benefit plan ID' })
  @IsString()
  @IsNotEmpty()
  benefitPlanId: string;

  @ApiPropertyOptional({ description: 'Check date (defaults to current date)' })
  @IsOptional()
  @IsDateString()
  checkDate?: string;
}

export class QualifyingEventDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Event type', enum: QualifyingEventType })
  @IsEnum(QualifyingEventType)
  eventType: QualifyingEventType;

  @ApiProperty({ description: 'Event date' })
  @IsDateString()
  eventDate: string;

  @ApiPropertyOptional({ description: 'Event description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Supporting documentation' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documents?: string[];
}

// ============================================================================
// ADDITIONAL WORKFLOW DTOs
// ============================================================================

export class EnrollEmployeeDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsNotEmpty()
  @IsString()
  employeeId: string;

  @ApiProperty({ description: 'Benefit plan ID' })
  @IsNotEmpty()
  @IsString()
  benefitPlanId: string;

  @ApiProperty({ description: 'Coverage level', enum: CoverageLevel })
  @IsEnum(CoverageLevel)
  coverageLevel: CoverageLevel;

  @ApiProperty({ description: 'Enrollment period ID' })
  @IsNotEmpty()
  @IsString()
  enrollmentPeriodId: string;

  @ApiPropertyOptional({ description: 'Dependents to include', type: [CreateDependentDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDependentDto)
  dependents?: Partial<CreateDependentDto>[];

  @ApiPropertyOptional({ description: 'Beneficiaries to include', type: [CreateBeneficiaryDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBeneficiaryDto)
  beneficiaries?: Partial<CreateBeneficiaryDto>[];

  @ApiPropertyOptional({ description: 'Benefit elections', type: [CreateBenefitElectionDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBenefitElectionDto)
  elections?: CreateBenefitElectionDto[];

  @ApiProperty({ description: 'User who initiated enrollment' })
  @IsNotEmpty()
  @IsString()
  enrolledBy: string;
}

export class WaiveBenefitDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsNotEmpty()
  @IsString()
  employeeId: string;

  @ApiProperty({ description: 'Benefit plan ID' })
  @IsNotEmpty()
  @IsString()
  benefitPlanId: string;

  @ApiProperty({ description: 'Enrollment period ID' })
  @IsNotEmpty()
  @IsString()
  enrollmentPeriodId: string;

  @ApiProperty({ description: 'Reason for waiving benefit' })
  @IsNotEmpty()
  @IsString()
  reason: string;

  @ApiProperty({ description: 'Other coverage source' })
  @IsNotEmpty()
  @IsString()
  otherCoverageSource: string;

  @ApiPropertyOptional({ description: 'Waiver credit amount' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  waiverCredit?: number;

  @ApiProperty({ description: 'User who processed waiver' })
  @IsNotEmpty()
  @IsString()
  waivedBy: string;
}

export class ProcessQualifyingEventDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsNotEmpty()
  @IsString()
  employeeId: string;

  @ApiProperty({ description: 'Type of qualifying event', enum: QualifyingEventType })
  @IsEnum(QualifyingEventType)
  eventType: QualifyingEventType;

  @ApiProperty({ description: 'Date of qualifying event' })
  @IsNotEmpty()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  eventDate: Date;

  @ApiProperty({ description: 'Description of the event' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: 'Supporting documents', type: [String] })
  @IsArray()
  @IsString({ each: true })
  supportingDocuments: string[];

  @ApiProperty({ description: 'User who processed the event' })
  @IsNotEmpty()
  @IsString()
  processedBy: string;
}

export class CreateOpenEnrollmentDto {
  @ApiProperty({ description: 'Enrollment year' })
  @IsNotEmpty()
  @IsNumber()
  @Min(2020)
  @Max(2050)
  year: number;

  @ApiProperty({ description: 'Open enrollment period name' })
  @IsNotEmpty()
  @IsString()
  @Length(3, 100)
  name: string;

  @ApiProperty({ description: 'Start date of enrollment period' })
  @IsNotEmpty()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate: Date;

  @ApiProperty({ description: 'End date of enrollment period' })
  @IsNotEmpty()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate: Date;

  @ApiProperty({ description: 'Effective date of coverage' })
  @IsNotEmpty()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  effectiveDate: Date;

  @ApiProperty({ description: 'Description of enrollment period' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: 'Eligible benefit plan IDs', type: [String] })
  @IsArray()
  @IsString({ each: true })
  eligiblePlans: string[];

  @ApiProperty({ description: 'User who created the enrollment period' })
  @IsNotEmpty()
  @IsString()
  createdBy: string;
}

export class BenefitStatementRequestDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsNotEmpty()
  @IsString()
  employeeId: string;

  @ApiProperty({ description: 'Statement year' })
  @IsNotEmpty()
  @IsNumber()
  @Min(2020)
  @Max(2050)
  statementYear: number;
}