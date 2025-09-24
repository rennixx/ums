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
  IsObject,
  IsEmail,
  IsPositive,
  MinLength,
  MaxLength
} from 'class-validator';

// Enums
export enum AidType {
  SCHOLARSHIP = 'SCHOLARSHIP',
  GRANT = 'GRANT',
  LOAN = 'LOAN',
  WORK_STUDY = 'WORK_STUDY',
  FELLOWSHIP = 'FELLOWSHIP',
  ASSISTANTSHIP = 'ASSISTANTSHIP',
  EMERGENCY_AID = 'EMERGENCY_AID'
}

export enum AidCategory {
  NEED_BASED = 'NEED_BASED',
  MERIT_BASED = 'MERIT_BASED',
  ATHLETIC = 'ATHLETIC',
  ACADEMIC = 'ACADEMIC',
  DEMOGRAPHIC = 'DEMOGRAPHIC',
  INSTITUTIONAL = 'INSTITUTIONAL',
  EXTERNAL = 'EXTERNAL'
}

export enum FundingSource {
  FEDERAL = 'FEDERAL',
  STATE = 'STATE',
  INSTITUTIONAL = 'INSTITUTIONAL',
  PRIVATE = 'PRIVATE',
  ENDOWMENT = 'ENDOWMENT',
  CORPORATE = 'CORPORATE'
}

export enum ApplicationStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  PENDING_DOCUMENTS = 'PENDING_DOCUMENTS',
  APPROVED = 'APPROVED',
  DENIED = 'DENIED',
  WAITLISTED = 'WAITLISTED',
  WITHDRAWN = 'WITHDRAWN'
}

export enum AwardStatus {
  OFFERED = 'OFFERED',
  ACCEPTED = 'ACCEPTED',
  DECLINED = 'DECLINED',
  PENDING = 'PENDING',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}

export enum WorkStudyType {
  ON_CAMPUS = 'ON_CAMPUS',
  OFF_CAMPUS = 'OFF_CAMPUS',
  COMMUNITY_SERVICE = 'COMMUNITY_SERVICE',
  RESEARCH = 'RESEARCH',
  TUTORING = 'TUTORING',
  ADMINISTRATIVE = 'ADMINISTRATIVE'
}

export enum AcademicLevel {
  FRESHMAN = 'FRESHMAN',
  SOPHOMORE = 'SOPHOMORE',
  JUNIOR = 'JUNIOR',
  SENIOR = 'SENIOR',
  GRADUATE = 'GRADUATE',
  DOCTORAL = 'DOCTORAL'
}

export enum EnrollmentStatus {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  HALF_TIME = 'HALF_TIME'
}

export enum ResidencyStatus {
  RESIDENT = 'RESIDENT',
  NON_RESIDENT = 'NON_RESIDENT',
  INTERNATIONAL = 'INTERNATIONAL'
}

export enum CitizenshipStatus {
  US_CITIZEN = 'US_CITIZEN',
  PERMANENT_RESIDENT = 'PERMANENT_RESIDENT',
  ELIGIBLE_NON_CITIZEN = 'ELIGIBLE_NON_CITIZEN'
}

export enum DocumentType {
  TRANSCRIPT = 'TRANSCRIPT',
  ESSAY = 'ESSAY',
  RECOMMENDATION = 'RECOMMENDATION',
  FINANCIAL_STATEMENT = 'FINANCIAL_STATEMENT',
  TAX_RETURN = 'TAX_RETURN',
  FAFSA = 'FAFSA',
  CSS_PROFILE = 'CSS_PROFILE',
  PORTFOLIO = 'PORTFOLIO',
  OTHER = 'OTHER'
}

export enum DisbursementMethod {
  DIRECT_TO_STUDENT = 'DIRECT_TO_STUDENT',
  CREDIT_TO_ACCOUNT = 'CREDIT_TO_ACCOUNT',
  THIRD_PARTY = 'THIRD_PARTY',
  COMBINATION = 'COMBINATION'
}

export enum TimesheetStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  PAID = 'PAID'
}

// DTOs for Financial Aid Program Management
export class AcademicRequirementsDto {
  @ApiPropertyOptional({
    description: 'Minimum GPA required',
    minimum: 0,
    maximum: 4,
    example: 3.0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(4)
  minGPA?: number;

  @ApiPropertyOptional({
    description: 'Maximum GPA allowed',
    minimum: 0,
    maximum: 4,
    example: 4.0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(4)
  maxGPA?: number;

  @ApiPropertyOptional({
    description: 'Specific majors eligible for this aid',
    type: [String],
    example: ['Computer Science', 'Engineering']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specificMajors?: string[];

  @ApiPropertyOptional({
    description: 'Majors excluded from this aid',
    type: [String],
    example: ['Undeclared']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excludedMajors?: string[];

  @ApiPropertyOptional({
    description: 'Class standing requirements',
    enum: AcademicLevel,
    isArray: true,
    example: [AcademicLevel.FRESHMAN, AcademicLevel.SOPHOMORE]
  })
  @IsOptional()
  @IsArray()
  @IsEnum(AcademicLevel, { each: true })
  classStanding?: AcademicLevel[];

  @ApiPropertyOptional({
    description: 'Enrollment status requirements',
    enum: EnrollmentStatus,
    isArray: true,
    example: [EnrollmentStatus.FULL_TIME]
  })
  @IsOptional()
  @IsArray()
  @IsEnum(EnrollmentStatus, { each: true })
  enrollmentStatus?: EnrollmentStatus[];

  @ApiPropertyOptional({
    description: 'Minimum credit hours required',
    minimum: 1,
    example: 12
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  minCreditHours?: number;

  @ApiPropertyOptional({
    description: 'Maximum credit hours allowed',
    minimum: 1,
    example: 21
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxCreditHours?: number;
}

export class FinancialRequirementsDto {
  @ApiPropertyOptional({
    description: 'Maximum Expected Family Contribution',
    minimum: 0,
    example: 5000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxEFC?: number;

  @ApiPropertyOptional({
    description: 'Maximum family income',
    minimum: 0,
    example: 75000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxIncome?: number;

  @ApiProperty({
    description: 'Whether FAFSA is required',
    example: true
  })
  @IsBoolean()
  requiresFAFSA: boolean;

  @ApiPropertyOptional({
    description: 'Whether CSS Profile is required',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  requiresCSS?: boolean;

  @ApiPropertyOptional({
    description: 'Level of financial need demonstration required',
    enum: ['EXCEPTIONAL', 'HIGH', 'MODERATE', 'ANY'],
    example: 'HIGH'
  })
  @IsOptional()
  @IsEnum(['EXCEPTIONAL', 'HIGH', 'MODERATE', 'ANY'])
  needDemonstration?: string;
}

export class DemographicRequirementsDto {
  @ApiPropertyOptional({
    description: 'Residency status requirements',
    enum: ResidencyStatus,
    isArray: true,
    example: [ResidencyStatus.RESIDENT]
  })
  @IsOptional()
  @IsArray()
  @IsEnum(ResidencyStatus, { each: true })
  residencyStatus?: ResidencyStatus[];

  @ApiPropertyOptional({
    description: 'Citizenship requirements',
    enum: CitizenshipStatus,
    isArray: true,
    example: [CitizenshipStatus.US_CITIZEN]
  })
  @IsOptional()
  @IsArray()
  @IsEnum(CitizenshipStatus, { each: true })
  citizenship?: CitizenshipStatus[];

  @ApiPropertyOptional({
    description: 'Age range requirements',
    type: Object,
    example: { min: 18, max: 25 }
  })
  @IsOptional()
  @IsObject()
  ageRange?: { min?: number; max?: number };

  @ApiPropertyOptional({
    description: 'Gender requirements',
    type: [String],
    example: ['FEMALE']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  gender?: string[];

  @ApiPropertyOptional({
    description: 'Ethnicity requirements',
    type: [String],
    example: ['Hispanic/Latino']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ethnicity?: string[];

  @ApiPropertyOptional({
    description: 'Whether first-generation college student status is required',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  firstGeneration?: boolean;
}

export class OtherRequirementsDto {
  @ApiPropertyOptional({
    description: 'Whether an essay is required',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  essayRequired?: boolean;

  @ApiPropertyOptional({
    description: 'Number of recommendations required',
    minimum: 0,
    example: 2
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  recommendationsRequired?: number;

  @ApiPropertyOptional({
    description: 'Whether an interview is required',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  interviewRequired?: boolean;

  @ApiPropertyOptional({
    description: 'Whether a portfolio is required',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  portfolioRequired?: boolean;

  @ApiPropertyOptional({
    description: 'Required community service hours',
    minimum: 0,
    example: 40
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  serviceHours?: number;

  @ApiPropertyOptional({
    description: 'Whether leadership experience is required',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  leadershipExperience?: boolean;

  @ApiPropertyOptional({
    description: 'Specific skills required',
    type: [String],
    example: ['Programming', 'Research']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specificSkills?: string[];

  @ApiPropertyOptional({
    description: 'Whether disability status is considered',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  disabilityStatus?: boolean;

  @ApiPropertyOptional({
    description: 'Whether veteran status is considered',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  veteranStatus?: boolean;
}

export class EligibilityCriteriaDto {
  @ApiProperty({
    description: 'Academic requirements for eligibility',
    type: AcademicRequirementsDto
  })
  @ValidateNested()
  @Type(() => AcademicRequirementsDto)
  academicRequirements: AcademicRequirementsDto;

  @ApiProperty({
    description: 'Financial requirements for eligibility',
    type: FinancialRequirementsDto
  })
  @ValidateNested()
  @Type(() => FinancialRequirementsDto)
  financialRequirements: FinancialRequirementsDto;

  @ApiPropertyOptional({
    description: 'Demographic requirements for eligibility',
    type: DemographicRequirementsDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DemographicRequirementsDto)
  demographicRequirements?: DemographicRequirementsDto;

  @ApiPropertyOptional({
    description: 'Other requirements for eligibility',
    type: OtherRequirementsDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => OtherRequirementsDto)
  otherRequirements?: OtherRequirementsDto;
}

export class CoverageAreaDto {
  @ApiProperty({
    description: 'Type of coverage',
    enum: ['TUITION', 'FEES', 'ROOM', 'BOARD', 'BOOKS', 'TRANSPORTATION', 'PERSONAL', 'TECHNOLOGY', 'OTHER'],
    example: 'TUITION'
  })
  @IsEnum(['TUITION', 'FEES', 'ROOM', 'BOARD', 'BOOKS', 'TRANSPORTATION', 'PERSONAL', 'TECHNOLOGY', 'OTHER'])
  type: string;

  @ApiPropertyOptional({
    description: 'Percentage of costs covered',
    minimum: 0,
    maximum: 100,
    example: 100
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  percentage?: number;

  @ApiPropertyOptional({
    description: 'Maximum amount covered',
    minimum: 0,
    example: 10000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxAmount?: number;

  @ApiPropertyOptional({
    description: 'Description of coverage',
    example: 'Full tuition coverage for in-state students'
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class AwardStructureDto {
  @ApiProperty({
    description: 'Type of award structure',
    enum: ['FIXED_AMOUNT', 'PERCENTAGE_TUITION', 'FULL_TUITION', 'VARIABLE', 'STIPEND', 'HOURLY_WAGE'],
    example: 'FIXED_AMOUNT'
  })
  @IsEnum(['FIXED_AMOUNT', 'PERCENTAGE_TUITION', 'FULL_TUITION', 'VARIABLE', 'STIPEND', 'HOURLY_WAGE'])
  awardType: string;

  @ApiPropertyOptional({
    description: 'Fixed award amount',
    minimum: 0,
    example: 5000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  amount?: number;

  @ApiPropertyOptional({
    description: 'Percentage of tuition covered',
    minimum: 0,
    maximum: 100,
    example: 50
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  percentage?: number;

  @ApiPropertyOptional({
    description: 'Minimum award amount',
    minimum: 0,
    example: 1000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minimumAmount?: number;

  @ApiPropertyOptional({
    description: 'Maximum award amount',
    minimum: 0,
    example: 25000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maximumAmount?: number;

  @ApiProperty({
    description: 'Areas covered by this award',
    type: [CoverageAreaDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CoverageAreaDto)
  coverageAreas: CoverageAreaDto[];

  @ApiProperty({
    description: 'Method of disbursement',
    enum: DisbursementMethod,
    example: DisbursementMethod.CREDIT_TO_ACCOUNT
  })
  @IsEnum(DisbursementMethod)
  disbursementMethod: DisbursementMethod;

  @ApiProperty({
    description: 'Tax status of the award',
    enum: ['TAXABLE', 'NON_TAXABLE', 'PARTIALLY_TAXABLE'],
    example: 'NON_TAXABLE'
  })
  @IsEnum(['TAXABLE', 'NON_TAXABLE', 'PARTIALLY_TAXABLE'])
  taxability: string;
}

export class ApplicationRequirementDto {
  @ApiProperty({
    description: 'Type of requirement',
    enum: DocumentType,
    example: DocumentType.ESSAY
  })
  @IsEnum(DocumentType)
  type: DocumentType;

  @ApiProperty({
    description: 'Name of the requirement',
    example: 'Personal Statement'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Description of the requirement',
    example: 'Write a 500-word personal statement about your goals'
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({
    description: 'Whether this requirement is mandatory',
    example: true
  })
  @IsBoolean()
  isRequired: boolean;

  @ApiPropertyOptional({
    description: 'Accepted file formats',
    type: [String],
    example: ['pdf', 'doc', 'docx']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  format?: string[];

  @ApiPropertyOptional({
    description: 'Maximum file size in MB',
    minimum: 1,
    example: 10
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxSize?: number;

  @ApiPropertyOptional({
    description: 'Special instructions for this requirement',
    example: 'Please include your student ID in the filename'
  })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({
    description: 'Specific deadline for this requirement',
    example: '2025-12-15'
  })
  @IsOptional()
  @IsDateString()
  deadline?: string;
}

export class AidDeadlinesDto {
  @ApiProperty({
    description: 'Main application deadline',
    example: '2025-12-01'
  })
  @IsDateString()
  applicationDeadline: string;

  @ApiPropertyOptional({
    description: 'Early application deadline for priority consideration',
    example: '2025-11-01'
  })
  @IsOptional()
  @IsDateString()
  earlyDeadline?: string;

  @ApiPropertyOptional({
    description: 'Renewal application deadline',
    example: '2026-03-01'
  })
  @IsOptional()
  @IsDateString()
  renewalDeadline?: string;

  @ApiPropertyOptional({
    description: 'Deadline to accept offered aid',
    example: '2026-05-01'
  })
  @IsOptional()
  @IsDateString()
  acceptanceDeadline?: string;

  @ApiPropertyOptional({
    description: 'Deadline for submitting required documents',
    example: '2025-12-15'
  })
  @IsOptional()
  @IsDateString()
  documentDeadline?: string;

  @ApiPropertyOptional({
    description: 'Deadline for submitting appeals',
    example: '2026-06-01'
  })
  @IsOptional()
  @IsDateString()
  appealDeadline?: string;
}

export class DisbursementScheduleDto {
  @ApiProperty({
    description: 'Frequency of disbursements',
    enum: ['LUMP_SUM', 'SEMESTER', 'QUARTERLY', 'MONTHLY', 'BIWEEKLY', 'CUSTOM'],
    example: 'SEMESTER'
  })
  @IsEnum(['LUMP_SUM', 'SEMESTER', 'QUARTERLY', 'MONTHLY', 'BIWEEKLY', 'CUSTOM'])
  frequency: string;

  @ApiProperty({
    description: 'Disbursement details',
    type: [Object],
    example: [
      { sequence: 1, percentage: 50, description: 'Fall disbursement' },
      { sequence: 2, percentage: 50, description: 'Spring disbursement' }
    ]
  })
  @IsArray()
  @IsObject({ each: true })
  disbursements: Array<{
    sequence: number;
    percentage: number;
    scheduledDate?: string;
    description?: string;
    conditions?: string[];
  }>;

  @ApiPropertyOptional({
    description: 'Holdback conditions',
    type: [Object],
    example: [{ percentage: 10, releaseConditions: ['Maintain 3.0 GPA'], deadline: '2026-05-01' }]
  })
  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  holdbacks?: Array<{
    percentage: number;
    releaseConditions: string[];
    deadline?: string;
  }>;
}

export class ProgramBudgetDto {
  @ApiProperty({
    description: 'Total budget for the program',
    minimum: 0,
    example: 1000000
  })
  @IsNumber()
  @Min(0)
  totalBudget: number;

  @ApiProperty({
    description: 'Currently available funds',
    minimum: 0,
    example: 750000
  })
  @IsNumber()
  @Min(0)
  availableFunds: number;

  @ApiProperty({
    description: 'Funds allocated but not yet disbursed',
    minimum: 0,
    example: 200000
  })
  @IsNumber()
  @Min(0)
  allocatedFunds: number;

  @ApiProperty({
    description: 'Funds already spent/disbursed',
    minimum: 0,
    example: 50000
  })
  @IsNumber()
  @Min(0)
  spentFunds: number;

  @ApiProperty({
    description: 'Funds pending approval/processing',
    minimum: 0,
    example: 100000
  })
  @IsNumber()
  @Min(0)
  pendingFunds: number;

  @ApiProperty({
    description: 'Fiscal year for this budget',
    example: '2025-2026'
  })
  @IsString()
  @IsNotEmpty()
  fiscalYear: string;

  @ApiProperty({
    description: 'Sources of budget funding',
    type: [String],
    example: ['Endowment', 'Alumni Donations']
  })
  @IsArray()
  @IsString({ each: true })
  budgetSource: string[];

  @ApiPropertyOptional({
    description: 'Budget restrictions or conditions',
    type: [String],
    example: ['Must be used for tuition only']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  restrictions?: string[];
}

export class ContactInformationDto {
  @ApiProperty({
    description: 'Primary contact information',
    type: Object,
    example: {
      name: 'John Smith',
      title: 'Financial Aid Director',
      email: 'jsmith@university.edu',
      phone: '555-0123',
      office: 'Student Services 204'
    }
  })
  @IsObject()
  primaryContact: {
    name: string;
    title: string;
    email: string;
    phone: string;
    office?: string;
  };

  @ApiProperty({
    description: 'Department responsible for this program',
    example: 'Financial Aid Office'
  })
  @IsString()
  @IsNotEmpty()
  department: string;

  @ApiPropertyOptional({
    description: 'Program website URL',
    example: 'https://university.edu/financial-aid/scholarships'
  })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiPropertyOptional({
    description: 'Additional contacts',
    type: [Object],
    example: [
      { name: 'Jane Doe', role: 'Assistant Director', email: 'jdoe@university.edu', phone: '555-0124' }
    ]
  })
  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  additionalContacts?: Array<{
    name: string;
    role: string;
    email: string;
    phone?: string;
  }>;
}

// Main DTOs for Financial Aid Program
export class CreateFinancialAidProgramDto {
  @ApiProperty({
    description: 'Name of the financial aid program',
    example: 'Presidential Merit Scholarship'
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiPropertyOptional({
    description: 'Program code (auto-generated if not provided)',
    example: 'PRES_MERIT_2025'
  })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  code?: string;

  @ApiProperty({
    description: 'Detailed description of the program',
    example: 'Merit-based scholarship for outstanding academic achievement'
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(1000)
  description: string;

  @ApiProperty({
    description: 'Type of financial aid',
    enum: AidType,
    example: AidType.SCHOLARSHIP
  })
  @IsEnum(AidType)
  type: AidType;

  @ApiProperty({
    description: 'Category of financial aid',
    enum: AidCategory,
    example: AidCategory.MERIT_BASED
  })
  @IsEnum(AidCategory)
  category: AidCategory;

  @ApiProperty({
    description: 'Source of funding',
    enum: FundingSource,
    example: FundingSource.INSTITUTIONAL
  })
  @IsEnum(FundingSource)
  fundingSource: FundingSource;

  @ApiPropertyOptional({
    description: 'Whether the program is currently active',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Whether the aid is renewable',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isRenewable?: boolean;

  @ApiPropertyOptional({
    description: 'Maximum number of renewals allowed',
    minimum: 0,
    example: 4
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxRenewals?: number;

  @ApiProperty({
    description: 'Eligibility criteria for the program',
    type: EligibilityCriteriaDto
  })
  @ValidateNested()
  @Type(() => EligibilityCriteriaDto)
  eligibilityCriteria: EligibilityCriteriaDto;

  @ApiProperty({
    description: 'Award structure and amounts',
    type: AwardStructureDto
  })
  @ValidateNested()
  @Type(() => AwardStructureDto)
  awardStructure: AwardStructureDto;

  @ApiPropertyOptional({
    description: 'Application requirements',
    type: [ApplicationRequirementDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ApplicationRequirementDto)
  applicationRequirements?: ApplicationRequirementDto[];

  @ApiProperty({
    description: 'Important deadlines',
    type: AidDeadlinesDto
  })
  @ValidateNested()
  @Type(() => AidDeadlinesDto)
  deadlines: AidDeadlinesDto;

  @ApiPropertyOptional({
    description: 'Disbursement schedule',
    type: DisbursementScheduleDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DisbursementScheduleDto)
  disbursementSchedule?: DisbursementScheduleDto;

  @ApiProperty({
    description: 'Budget information',
    type: ProgramBudgetDto
  })
  @ValidateNested()
  @Type(() => ProgramBudgetDto)
  budgetInfo: ProgramBudgetDto;

  @ApiProperty({
    description: 'Contact information',
    type: ContactInformationDto
  })
  @ValidateNested()
  @Type(() => ContactInformationDto)
  contactInfo: ContactInformationDto;

  @ApiPropertyOptional({
    description: 'Additional metadata',
    type: Object,
    example: { priority: 'high', department_code: 'FINAID' }
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

export class UpdateFinancialAidProgramDto {
  @ApiPropertyOptional({
    description: 'Name of the financial aid program'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the program'
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({
    description: 'Type of financial aid',
    enum: AidType
  })
  @IsOptional()
  @IsEnum(AidType)
  type?: AidType;

  @ApiPropertyOptional({
    description: 'Category of financial aid',
    enum: AidCategory
  })
  @IsOptional()
  @IsEnum(AidCategory)
  category?: AidCategory;

  @ApiPropertyOptional({
    description: 'Source of funding',
    enum: FundingSource
  })
  @IsOptional()
  @IsEnum(FundingSource)
  fundingSource?: FundingSource;

  @ApiPropertyOptional({
    description: 'Whether the program is currently active'
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Whether the aid is renewable'
  })
  @IsOptional()
  @IsBoolean()
  isRenewable?: boolean;

  @ApiPropertyOptional({
    description: 'Maximum number of renewals allowed',
    minimum: 0
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxRenewals?: number;

  @ApiPropertyOptional({
    description: 'Eligibility criteria for the program',
    type: EligibilityCriteriaDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => EligibilityCriteriaDto)
  eligibilityCriteria?: EligibilityCriteriaDto;

  @ApiPropertyOptional({
    description: 'Award structure and amounts',
    type: AwardStructureDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AwardStructureDto)
  awardStructure?: AwardStructureDto;

  @ApiPropertyOptional({
    description: 'Application requirements',
    type: [ApplicationRequirementDto]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ApplicationRequirementDto)
  applicationRequirements?: ApplicationRequirementDto[];

  @ApiPropertyOptional({
    description: 'Important deadlines',
    type: AidDeadlinesDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AidDeadlinesDto)
  deadlines?: AidDeadlinesDto;

  @ApiPropertyOptional({
    description: 'Disbursement schedule',
    type: DisbursementScheduleDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DisbursementScheduleDto)
  disbursementSchedule?: DisbursementScheduleDto;

  @ApiPropertyOptional({
    description: 'Budget information',
    type: ProgramBudgetDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ProgramBudgetDto)
  budgetInfo?: ProgramBudgetDto;

  @ApiPropertyOptional({
    description: 'Contact information',
    type: ContactInformationDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ContactInformationDto)
  contactInfo?: ContactInformationDto;

  @ApiPropertyOptional({
    description: 'Additional metadata',
    type: Object
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

// DTOs for Application Management
export class PersonalInfoDto {
  @ApiProperty({
    description: 'First name',
    example: 'John'
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(50)
  firstName: string;

  @ApiProperty({
    description: 'Last name',
    example: 'Doe'
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(50)
  lastName: string;

  @ApiPropertyOptional({
    description: 'Middle name',
    example: 'Michael'
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  middleName?: string;

  @ApiProperty({
    description: 'Date of birth',
    example: '2000-05-15'
  })
  @IsDateString()
  dateOfBirth: string;

  @ApiPropertyOptional({
    description: 'Social Security Number (last 4 digits)',
    example: '1234'
  })
  @IsOptional()
  @IsString()
  @MinLength(4)
  @MaxLength(4)
  ssn?: string;

  @ApiProperty({
    description: 'Citizenship status',
    enum: CitizenshipStatus,
    example: CitizenshipStatus.US_CITIZEN
  })
  @IsEnum(CitizenshipStatus)
  citizenship: CitizenshipStatus;

  @ApiProperty({
    description: 'Residency status',
    enum: ResidencyStatus,
    example: ResidencyStatus.RESIDENT
  })
  @IsEnum(ResidencyStatus)
  residencyStatus: ResidencyStatus;

  @ApiPropertyOptional({
    description: 'Ethnicity',
    type: [String],
    example: ['Hispanic/Latino']
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ethnicity?: string[];

  @ApiPropertyOptional({
    description: 'Gender',
    example: 'MALE'
  })
  @IsOptional()
  @IsString()
  gender?: string;

  @ApiPropertyOptional({
    description: 'First generation college student',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  firstGeneration?: boolean;

  @ApiPropertyOptional({
    description: 'Veteran status',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  veteranStatus?: boolean;

  @ApiPropertyOptional({
    description: 'Disability status',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  disabilityStatus?: boolean;
}

export class AddressDto {
  @ApiProperty({
    description: 'Street address line 1',
    example: '123 Main St'
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  street1: string;

  @ApiPropertyOptional({
    description: 'Street address line 2',
    example: 'Apt 4B'
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  street2?: string;

  @ApiProperty({
    description: 'City',
    example: 'Anytown'
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  city: string;

  @ApiProperty({
    description: 'State or province',
    example: 'CA'
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  state: string;

  @ApiProperty({
    description: 'Postal code',
    example: '12345'
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  zipCode: string;

  @ApiProperty({
    description: 'Country',
    example: 'USA'
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  country: string;
}

export class FinancialInfoDto {
  @ApiProperty({
    description: 'FAFSA completion status',
    example: true
  })
  @IsBoolean()
  fafsaCompleted: boolean;

  @ApiPropertyOptional({
    description: 'Expected Family Contribution from FAFSA',
    minimum: 0,
    example: 5000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  efc?: number;

  @ApiPropertyOptional({
    description: 'CSS Profile completion status',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  cssProfileCompleted?: boolean;

  @ApiPropertyOptional({
    description: 'Student annual income',
    minimum: 0,
    example: 15000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  studentIncome?: number;

  @ApiPropertyOptional({
    description: 'Parent annual income',
    minimum: 0,
    example: 75000
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  parentIncome?: number;

  @ApiPropertyOptional({
    description: 'Household size',
    minimum: 1,
    example: 4
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  householdSize?: number;

  @ApiPropertyOptional({
    description: 'Number of household members in college',
    minimum: 0,
    example: 2
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  membersInCollege?: number;
}

export class AcademicInfoDto {
  @ApiProperty({
    description: 'Current cumulative GPA',
    minimum: 0,
    maximum: 4,
    example: 3.75
  })
  @IsNumber()
  @Min(0)
  @Max(4)
  currentGPA: number;

  @ApiPropertyOptional({
    description: 'Major GPA',
    minimum: 0,
    maximum: 4,
    example: 3.85
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(4)
  majorGPA?: number;

  @ApiProperty({
    description: 'Total credits completed',
    minimum: 0,
    example: 60
  })
  @IsNumber()
  @Min(0)
  creditsCompleted: number;

  @ApiProperty({
    description: 'Credits currently in progress',
    minimum: 0,
    example: 15
  })
  @IsNumber()
  @Min(0)
  creditsInProgress: number;

  @ApiProperty({
    description: 'Expected graduation date',
    example: '2026-05-15'
  })
  @IsDateString()
  expectedGraduation: string;

  @ApiProperty({
    description: 'Current academic standing',
    example: 'Good Standing'
  })
  @IsString()
  @IsNotEmpty()
  academicStanding: string;

  @ApiPropertyOptional({
    description: 'Class rank',
    minimum: 1,
    example: 15
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  classRank?: number;

  @ApiPropertyOptional({
    description: 'Total class size',
    minimum: 1,
    example: 500
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  classSize?: number;
}

export class CreateAidApplicationDto {
  @ApiProperty({
    description: 'Financial aid program ID',
    example: 'prog_123'
  })
  @IsString()
  @IsNotEmpty()
  programId: string;

  @ApiPropertyOptional({
    description: 'Academic year for the application',
    example: '2025-2026'
  })
  @IsOptional()
  @IsString()
  academicYear?: string;

  @ApiProperty({
    description: 'Personal information',
    type: PersonalInfoDto
  })
  @ValidateNested()
  @Type(() => PersonalInfoDto)
  personalInfo: PersonalInfoDto;

  @ApiProperty({
    description: 'Financial information',
    type: FinancialInfoDto
  })
  @ValidateNested()
  @Type(() => FinancialInfoDto)
  financialInfo: FinancialInfoDto;

  @ApiProperty({
    description: 'Academic information',
    type: AcademicInfoDto
  })
  @ValidateNested()
  @Type(() => AcademicInfoDto)
  academicInfo: AcademicInfoDto;

  @ApiPropertyOptional({
    description: 'Essay responses',
    type: [Object],
    example: [{ questionId: 'q1', question: 'Why do you deserve this aid?', response: 'I am dedicated...', wordCount: 250 }]
  })
  @IsOptional()
  @IsArray()
  @IsObject({ each: true })
  essayResponses?: Array<{
    questionId: string;
    question: string;
    response: string;
    wordCount: number;
  }>;

  @ApiPropertyOptional({
    description: 'Additional metadata',
    type: Object
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

// Response DTOs
export class FinancialAidProgramResponseDto {
  @ApiProperty({ example: 'aid_prog_123' })
  id: string;

  @ApiProperty({ example: 'Presidential Merit Scholarship' })
  name: string;

  @ApiProperty({ example: 'PRES_MERIT_2025' })
  code: string;

  @ApiProperty({ example: 'Merit-based scholarship for outstanding academic achievement' })
  description: string;

  @ApiProperty({ enum: AidType, example: AidType.SCHOLARSHIP })
  type: AidType;

  @ApiProperty({ enum: AidCategory, example: AidCategory.MERIT_BASED })
  category: AidCategory;

  @ApiProperty({ enum: FundingSource, example: FundingSource.INSTITUTIONAL })
  fundingSource: FundingSource;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: true })
  isRenewable: boolean;

  @ApiProperty({ example: 4 })
  maxRenewals?: number;

  @ApiProperty({ type: EligibilityCriteriaDto })
  eligibilityCriteria: EligibilityCriteriaDto;

  @ApiProperty({ type: AwardStructureDto })
  awardStructure: AwardStructureDto;

  @ApiProperty({ type: [ApplicationRequirementDto] })
  applicationRequirements: ApplicationRequirementDto[];

  @ApiProperty({ type: AidDeadlinesDto })
  deadlines: AidDeadlinesDto;

  @ApiProperty({ type: DisbursementScheduleDto })
  disbursementSchedule: DisbursementScheduleDto;

  @ApiProperty({ type: ProgramBudgetDto })
  budgetInfo: ProgramBudgetDto;

  @ApiProperty({ type: ContactInformationDto })
  contactInfo: ContactInformationDto;

  @ApiProperty({ type: Object })
  metadata: Record<string, any>;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  updatedAt: Date;
}

export class AidApplicationResponseDto {
  @ApiProperty({ example: 'aid_app_123' })
  id: string;

  @ApiProperty({ example: 'prog_123' })
  programId: string;

  @ApiProperty({ example: 'student_123' })
  studentId: string;

  @ApiProperty({ example: '2025-2026' })
  academicYear: string;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  applicationDate: Date;

  @ApiProperty({ enum: ApplicationStatus, example: ApplicationStatus.SUBMITTED })
  status: ApplicationStatus;

  @ApiProperty({ example: 'MEDIUM' })
  priority: string;

  @ApiProperty({ type: PersonalInfoDto })
  personalInfo: PersonalInfoDto;

  @ApiProperty({ type: FinancialInfoDto })
  financialInfo: FinancialInfoDto;

  @ApiProperty({ type: AcademicInfoDto })
  academicInfo: AcademicInfoDto;

  @ApiProperty({ type: [Object] })
  essayResponses: Array<{
    questionId: string;
    question: string;
    response: string;
    wordCount: number;
  }>;

  @ApiProperty({ type: [Object] })
  submittedDocuments: Array<{
    id: string;
    requirementId: string;
    fileName: string;
    uploadDate: Date;
    status: string;
  }>;

  @ApiProperty({ type: [Object] })
  reviewHistory: Array<{
    id: string;
    reviewerId: string;
    reviewerName: string;
    reviewDate: Date;
    action: string;
    comments: string;
  }>;

  @ApiProperty({ example: 'Application in good standing' })
  reviewNotes: string;

  @ApiProperty({ type: Object })
  metadata: Record<string, any>;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-01-15T10:00:00Z' })
  updatedAt: Date;

  @ApiPropertyOptional({ example: '2025-01-16T10:00:00Z' })
  submittedAt?: Date;

  @ApiPropertyOptional({ example: '2025-01-20T10:00:00Z' })
  reviewedAt?: Date;

  @ApiPropertyOptional({ example: '2025-01-25T10:00:00Z' })
  decidedAt?: Date;
}

// Filtering and Search DTOs
export class FinancialAidProgramFilterDto {
  @ApiPropertyOptional({
    description: 'Search term for program name or description',
    example: 'scholarship'
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    description: 'Filter by aid type',
    enum: AidType
  })
  @IsOptional()
  @IsEnum(AidType)
  type?: AidType;

  @ApiPropertyOptional({
    description: 'Filter by aid category',
    enum: AidCategory
  })
  @IsOptional()
  @IsEnum(AidCategory)
  category?: AidCategory;

  @ApiPropertyOptional({
    description: 'Filter by funding source',
    enum: FundingSource
  })
  @IsOptional()
  @IsEnum(FundingSource)
  fundingSource?: FundingSource;

  @ApiPropertyOptional({
    description: 'Filter by active status',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by renewable status',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  isRenewable?: boolean;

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
    example: 'name'
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: ['asc', 'desc'],
    example: 'asc'
  })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class AidApplicationFilterDto {
  @ApiPropertyOptional({
    description: 'Filter by student ID',
    example: 'student_123'
  })
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiPropertyOptional({
    description: 'Filter by program ID',
    example: 'prog_123'
  })
  @IsOptional()
  @IsString()
  programId?: string;

  @ApiPropertyOptional({
    description: 'Filter by application status',
    enum: ApplicationStatus
  })
  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  @ApiPropertyOptional({
    description: 'Filter by academic year',
    example: '2025-2026'
  })
  @IsOptional()
  @IsString()
  academicYear?: string;

  @ApiPropertyOptional({
    description: 'Filter by application date range start',
    example: '2025-01-01'
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Filter by application date range end',
    example: '2025-12-31'
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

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
    example: 'applicationDate'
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

// Paginated Response DTOs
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

export class PaginatedFinancialAidProgramsResponseDto extends PaginatedResponseDto<FinancialAidProgramResponseDto> {
  @ApiProperty({ type: [FinancialAidProgramResponseDto] })
  data: FinancialAidProgramResponseDto[];
}

export class PaginatedAidApplicationsResponseDto extends PaginatedResponseDto<AidApplicationResponseDto> {
  @ApiProperty({ type: [AidApplicationResponseDto] })
  data: AidApplicationResponseDto[];
}