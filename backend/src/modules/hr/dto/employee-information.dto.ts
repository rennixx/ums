import { IsString, IsEmail, IsOptional, IsEnum, IsDateString, IsBoolean, IsNumber, IsArray, ValidateNested, Min, Max, Length, Matches } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmployeeStatus, EmployeeType, EmploymentCategory, MaritalStatus, Gender } from '../services/employee-information.service';

export class AddressDto {
  @ApiProperty({ description: 'Street address line 1' })
  @IsString()
  @Length(1, 100)
  street1: string;

  @ApiPropertyOptional({ description: 'Street address line 2' })
  @IsOptional()
  @IsString()
  @Length(0, 100)
  street2?: string;

  @ApiProperty({ description: 'City' })
  @IsString()
  @Length(1, 50)
  city: string;

  @ApiProperty({ description: 'State or province' })
  @IsString()
  @Length(2, 50)
  state: string;

  @ApiProperty({ description: 'ZIP or postal code' })
  @IsString()
  @Matches(/^\d{5}(-\d{4})?$/, { message: 'Invalid ZIP code format' })
  zipCode: string;

  @ApiProperty({ description: 'Country code', default: 'US' })
  @IsString()
  @Length(2, 3)
  country: string;
}

export class PersonalInformationDto {
  @ApiProperty({ description: 'First name' })
  @IsString()
  @Length(1, 50)
  firstName: string;

  @ApiPropertyOptional({ description: 'Middle name' })
  @IsOptional()
  @IsString()
  @Length(0, 50)
  middleName?: string;

  @ApiProperty({ description: 'Last name' })
  @IsString()
  @Length(1, 50)
  lastName: string;

  @ApiPropertyOptional({ description: 'Preferred name' })
  @IsOptional()
  @IsString()
  @Length(0, 50)
  preferredName?: string;

  @ApiProperty({ description: 'Date of birth' })
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({ description: 'Social Security Number' })
  @IsString()
  @Matches(/^\d{3}-\d{2}-\d{4}$/, { message: 'Invalid SSN format (XXX-XX-XXXX)' })
  ssn: string;

  @ApiProperty({ description: 'Gender', enum: Gender })
  @IsEnum(Gender)
  gender: Gender;

  @ApiProperty({ description: 'Marital status', enum: MaritalStatus })
  @IsEnum(MaritalStatus)
  maritalStatus: MaritalStatus;

  @ApiProperty({ description: 'Citizenship', default: 'US' })
  @IsString()
  @Length(2, 50)
  citizenship: string;

  @ApiPropertyOptional({ description: 'Ethnicity' })
  @IsOptional()
  @IsString()
  @Length(0, 50)
  ethnicity?: string;

  @ApiPropertyOptional({ description: 'Veteran status' })
  @IsOptional()
  @IsBoolean()
  veteranStatus?: boolean;

  @ApiPropertyOptional({ description: 'Disability status' })
  @IsOptional()
  @IsBoolean()
  disabilityStatus?: boolean;
}

export class ContactInformationDto {
  @ApiPropertyOptional({ description: 'Personal email address' })
  @IsOptional()
  @IsEmail()
  personalEmail?: string;

  @ApiProperty({ description: 'Work email address' })
  @IsEmail()
  workEmail: string;

  @ApiPropertyOptional({ description: 'Personal phone number' })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[\d\s\-\(\)\.]+$/, { message: 'Invalid phone number format' })
  personalPhone?: string;

  @ApiPropertyOptional({ description: 'Work phone number' })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[\d\s\-\(\)\.]+$/, { message: 'Invalid phone number format' })
  workPhone?: string;

  @ApiProperty({ description: 'Home address' })
  @ValidateNested()
  @Type(() => AddressDto)
  homeAddress: AddressDto;

  @ApiPropertyOptional({ description: 'Mailing address (if different from home)' })
  @IsOptional()
  @ValidateNested()
  @Type(() => AddressDto)
  mailingAddress?: AddressDto;
}

export class WorkScheduleDto {
  @ApiProperty({ description: 'Standard work hours per week', minimum: 1, maximum: 80 })
  @IsNumber()
  @Min(1)
  @Max(80)
  standardHours: number;

  @ApiProperty({ description: 'Flexible time allowed' })
  @IsBoolean()
  flexTime: boolean;

  @ApiProperty({ description: 'Remote work allowed' })
  @IsBoolean()
  remoteWork: boolean;

  @ApiProperty({ description: 'Time zone' })
  @IsString()
  timeZone: string;
}

export class SalaryInformationDto {
  @ApiProperty({ description: 'Current salary amount', minimum: 0 })
  @IsNumber()
  @Min(0)
  currentSalary: number;

  @ApiProperty({ description: 'Salary type', enum: ['hourly', 'salary', 'stipend'] })
  @IsEnum(['hourly', 'salary', 'stipend'])
  salaryType: 'hourly' | 'salary' | 'stipend';

  @ApiProperty({ description: 'Pay frequency', enum: ['weekly', 'bi_weekly', 'semi_monthly', 'monthly'] })
  @IsEnum(['weekly', 'bi_weekly', 'semi_monthly', 'monthly'])
  payFrequency: 'weekly' | 'bi_weekly' | 'semi_monthly' | 'monthly';

  @ApiProperty({ description: 'Currency code', default: 'USD' })
  @IsString()
  @Length(3, 3)
  currency: string;

  @ApiProperty({ description: 'Effective date' })
  @IsDateString()
  effectiveDate: string;

  @ApiPropertyOptional({ description: 'Pay grade' })
  @IsOptional()
  @IsString()
  payGrade?: string;

  @ApiPropertyOptional({ description: 'Pay step' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  payStep?: number;
}

export class EmploymentInformationDto {
  @ApiProperty({ description: 'Employee status', enum: EmployeeStatus })
  @IsEnum(EmployeeStatus)
  status: EmployeeStatus;

  @ApiProperty({ description: 'Employee type', enum: EmployeeType })
  @IsEnum(EmployeeType)
  type: EmployeeType;

  @ApiProperty({ description: 'Employment category', enum: EmploymentCategory })
  @IsEnum(EmploymentCategory)
  category: EmploymentCategory;

  @ApiProperty({ description: 'Hire date' })
  @IsDateString()
  hireDate: string;

  @ApiProperty({ description: 'Start date' })
  @IsDateString()
  startDate: string;

  @ApiPropertyOptional({ description: 'End date' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Probation end date' })
  @IsOptional()
  @IsDateString()
  probationEndDate?: string;

  @ApiProperty({ description: 'Job title' })
  @IsString()
  @Length(1, 100)
  title: string;

  @ApiProperty({ description: 'Department ID' })
  @IsString()
  departmentId: string;

  @ApiProperty({ description: 'Supervisor employee ID' })
  @IsString()
  supervisor: string;

  @ApiProperty({ description: 'Work location ID' })
  @IsString()
  locationId: string;

  @ApiProperty({ description: 'Work schedule' })
  @ValidateNested()
  @Type(() => WorkScheduleDto)
  workSchedule: WorkScheduleDto;

  @ApiProperty({ description: 'Salary information' })
  @ValidateNested()
  @Type(() => SalaryInformationDto)
  salaryInfo: SalaryInformationDto;
}

export class CreateEmployeeDto {
  @ApiProperty({ description: 'Personal information' })
  @ValidateNested()
  @Type(() => PersonalInformationDto)
  personalInfo: PersonalInformationDto;

  @ApiProperty({ description: 'Employment information' })
  @ValidateNested()
  @Type(() => EmploymentInformationDto)
  employmentInfo: EmploymentInformationDto;

  @ApiProperty({ description: 'Contact information' })
  @ValidateNested()
  @Type(() => ContactInformationDto)
  contactInfo: ContactInformationDto;
}

export class UpdateEmployeeDto {
  @ApiPropertyOptional({ description: 'Personal information updates' })
  @IsOptional()
  @ValidateNested()
  @Type(() => PersonalInformationDto)
  personalInfo?: Partial<PersonalInformationDto>;

  @ApiPropertyOptional({ description: 'Employment information updates' })
  @IsOptional()
  @ValidateNested()
  @Type(() => EmploymentInformationDto)
  employmentInfo?: Partial<EmploymentInformationDto>;

  @ApiPropertyOptional({ description: 'Contact information updates' })
  @IsOptional()
  @ValidateNested()
  @Type(() => ContactInformationDto)
  contactInfo?: Partial<ContactInformationDto>;
}

export class EmergencyContactDto {
  @ApiProperty({ description: 'Contact name' })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({ description: 'Relationship to employee' })
  @IsString()
  @Length(1, 50)
  relationship: string;

  @ApiProperty({ description: 'Primary phone number' })
  @IsString()
  @Matches(/^\+?[\d\s\-\(\)\.]+$/, { message: 'Invalid phone number format' })
  primaryPhone: string;

  @ApiPropertyOptional({ description: 'Secondary phone number' })
  @IsOptional()
  @IsString()
  @Matches(/^\+?[\d\s\-\(\)\.]+$/, { message: 'Invalid phone number format' })
  secondaryPhone?: string;

  @ApiPropertyOptional({ description: 'Email address' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ description: 'Address' })
  @ValidateNested()
  @Type(() => AddressDto)
  address: AddressDto;

  @ApiProperty({ description: 'Is primary emergency contact' })
  @IsBoolean()
  isPrimary: boolean;
}

export class EmployeeDocumentDto {
  @ApiProperty({ description: 'Document type', enum: ['i9', 'w4', 'contract', 'review', 'disciplinary', 'training', 'other'] })
  @IsEnum(['i9', 'w4', 'contract', 'review', 'disciplinary', 'training', 'other'])
  type: 'i9' | 'w4' | 'contract' | 'review' | 'disciplinary' | 'training' | 'other';

  @ApiProperty({ description: 'Document title' })
  @IsString()
  @Length(1, 200)
  title: string;

  @ApiPropertyOptional({ description: 'Document description' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  description?: string;

  @ApiProperty({ description: 'File path or URL' })
  @IsString()
  filePath: string;

  @ApiPropertyOptional({ description: 'Expiration date' })
  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @ApiProperty({ description: 'Is confidential document' })
  @IsBoolean()
  isConfidential: boolean;

  @ApiPropertyOptional({ description: 'Document tags' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];
}

export class CreateDepartmentDto {
  @ApiProperty({ description: 'Department name' })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({ description: 'Department code' })
  @IsString()
  @Length(1, 20)
  @Matches(/^[A-Z0-9-_]+$/, { message: 'Code must contain only uppercase letters, numbers, hyphens, and underscores' })
  code: string;

  @ApiPropertyOptional({ description: 'Parent department ID' })
  @IsOptional()
  @IsString()
  parentDepartment?: string;

  @ApiProperty({ description: 'Head of department employee ID' })
  @IsString()
  headOfDepartment: string;

  @ApiProperty({ description: 'Budget code' })
  @IsString()
  @Length(1, 50)
  budgetCode: string;

  @ApiProperty({ description: 'Cost center' })
  @IsString()
  @Length(1, 50)
  costCenter: string;

  @ApiPropertyOptional({ description: 'Department description' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  description?: string;
}

export class TerminateEmployeeDto {
  @ApiProperty({ description: 'Termination date' })
  @IsDateString()
  terminationDate: string;

  @ApiProperty({ description: 'Termination reason' })
  @IsString()
  @Length(1, 500)
  reason: string;

  @ApiProperty({ description: 'Termination type', enum: ['voluntary', 'involuntary', 'retirement', 'layoff'] })
  @IsEnum(['voluntary', 'involuntary', 'retirement', 'layoff'])
  terminationType: 'voluntary' | 'involuntary' | 'retirement' | 'layoff';

  @ApiProperty({ description: 'Final work day' })
  @IsDateString()
  finalWorkDay: string;

  @ApiProperty({ description: 'Exit interview completed' })
  @IsBoolean()
  exitInterviewCompleted: boolean;

  @ApiPropertyOptional({ description: 'Additional notes' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  notes?: string;
}

export class EmployeeSearchDto {
  @ApiPropertyOptional({ description: 'Search query' })
  @IsOptional()
  @IsString()
  @Length(0, 100)
  query?: string;

  @ApiPropertyOptional({ description: 'Department ID' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ description: 'Employee status', enum: EmployeeStatus })
  @IsOptional()
  @IsEnum(EmployeeStatus)
  status?: EmployeeStatus;

  @ApiPropertyOptional({ description: 'Employee type', enum: EmployeeType })
  @IsOptional()
  @IsEnum(EmployeeType)
  type?: EmployeeType;

  @ApiPropertyOptional({ description: 'Employment category', enum: EmploymentCategory })
  @IsOptional()
  @IsEnum(EmploymentCategory)
  category?: EmploymentCategory;

  @ApiPropertyOptional({ description: 'Location ID' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ description: 'Supervisor employee ID' })
  @IsOptional()
  @IsString()
  supervisor?: string;

  @ApiPropertyOptional({ description: 'Hire date start' })
  @IsOptional()
  @IsDateString()
  hireDateStart?: string;

  @ApiPropertyOptional({ description: 'Hire date end' })
  @IsOptional()
  @IsDateString()
  hireDateEnd?: string;

  @ApiPropertyOptional({ description: 'Results limit', minimum: 1, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number;

  @ApiPropertyOptional({ description: 'Results offset', minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Transform(({ value }) => parseInt(value))
  offset?: number;
}

export class EmployeeNoteDto {
  @ApiProperty({ description: 'Note type', enum: ['general', 'disciplinary', 'performance', 'medical', 'confidential'] })
  @IsEnum(['general', 'disciplinary', 'performance', 'medical', 'confidential'])
  type: 'general' | 'disciplinary' | 'performance' | 'medical' | 'confidential';

  @ApiProperty({ description: 'Note content' })
  @IsString()
  @Length(1, 2000)
  content: string;

  @ApiProperty({ description: 'Is private note' })
  @IsBoolean()
  isPrivate: boolean;

  @ApiPropertyOptional({ description: 'Note expiration date' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

// Response DTOs
export class EmployeeResponseDto {
  @ApiProperty({ description: 'Employee ID' })
  id: string;

  @ApiProperty({ description: 'Employee number' })
  employeeNumber: string;

  @ApiProperty({ description: 'Personal information' })
  personalInfo: PersonalInformationDto;

  @ApiProperty({ description: 'Employment information' })
  employmentInfo: EmploymentInformationDto;

  @ApiProperty({ description: 'Contact information' })
  contactInfo: ContactInformationDto;

  @ApiProperty({ description: 'Emergency contacts' })
  emergencyContacts: EmergencyContactDto[];

  @ApiProperty({ description: 'Employee documents' })
  documents: EmployeeDocumentDto[];

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;

  @ApiProperty({ description: 'Created by user ID' })
  createdBy: string;

  @ApiProperty({ description: 'Last modified by user ID' })
  lastModifiedBy: string;
}

export class EmployeeSearchResponseDto {
  @ApiProperty({ description: 'Found employees', type: [EmployeeResponseDto] })
  employees: EmployeeResponseDto[];

  @ApiProperty({ description: 'Total count' })
  total: number;

  @ApiProperty({ description: 'Search summary' })
  summary: {
    totalFound: number;
    page: number;
    totalPages: number;
  };
}

export class DepartmentResponseDto {
  @ApiProperty({ description: 'Department ID' })
  id: string;

  @ApiProperty({ description: 'Department name' })
  name: string;

  @ApiProperty({ description: 'Department code' })
  code: string;

  @ApiProperty({ description: 'Parent department ID' })
  parentDepartment?: string;

  @ApiProperty({ description: 'Head of department employee ID' })
  headOfDepartment: string;

  @ApiProperty({ description: 'Budget code' })
  budgetCode: string;

  @ApiProperty({ description: 'Cost center' })
  costCenter: string;

  @ApiProperty({ description: 'Department description' })
  description?: string;
}

export class OrganizationChartResponseDto {
  @ApiProperty({ description: 'All departments', type: [DepartmentResponseDto] })
  departments: DepartmentResponseDto[];

  @ApiProperty({ description: 'Reporting relationships' })
  reportingStructure: any[];

  @ApiProperty({ description: 'Headcount summary' })
  headcount: {
    totalEmployees: number;
    byStatus: Record<string, number>;
    byType: Record<string, number>;
    byDepartment: Record<string, number>;
    byCategory: Record<string, number>;
  };
}