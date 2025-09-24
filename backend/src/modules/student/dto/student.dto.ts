import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsDateString,
  IsEnum,
  IsArray,
  ValidateNested,
  Min,
  Max,
  Length,
  Matches,
  IsObject,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  StudentStatus,
  AcademicStanding,
  AdmissionType,
  EnrollmentType,
  ResidencyStatus,
  Gender,
  DegreeType,
} from '@prisma/client';

// User Information DTO (defined first to avoid circular reference)
export class CreateUserInfoDto {
  @ApiProperty({
    description: 'Email address',
    example: 'john.doe@university.edu',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'First name',
    example: 'John',
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @Length(1, 50)
  firstName: string;

  @ApiProperty({
    description: 'Last name',
    example: 'Doe',
    minLength: 1,
    maxLength: 50,
  })
  @IsString()
  @Length(1, 50)
  lastName: string;

  @ApiPropertyOptional({
    description: 'Middle name',
    example: 'Michael',
    maxLength: 50,
  })
  @IsOptional()
  @IsString()
  @Length(0, 50)
  middleName?: string;

  @ApiPropertyOptional({
    description: 'Date of birth',
    example: '1995-06-15',
  })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({
    enum: Gender,
    description: 'Gender',
  })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '+1-555-123-4567',
  })
  @IsOptional()
  @IsString()
  @Matches(/^[\+]?[1-9][\d]{0,15}$/, {
    message: 'Phone number must be a valid international format',
  })
  phone?: string;

  @ApiPropertyOptional({
    description: 'Street address',
    example: '123 Main St',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'City',
    example: 'New York',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'State',
    example: 'NY',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({
    description: 'ZIP code',
    example: '10001',
  })
  @IsOptional()
  @IsString()
  zipCode?: string;

  @ApiPropertyOptional({
    description: 'Country',
    example: 'USA',
    default: 'USA',
  })
  @IsOptional()
  @IsString()
  country?: string;
}

// Emergency Contact DTO
export class EmergencyContactDto {
  @ApiProperty({
    description: 'Contact name',
    example: 'Jane Doe',
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({
    description: 'Relationship to student',
    example: 'Mother',
  })
  @IsString()
  @Length(1, 50)
  relationship: string;

  @ApiProperty({
    description: 'Phone number',
    example: '+1-555-987-6543',
  })
  @IsString()
  phone: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'jane.doe@email.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Address',
    example: '456 Emergency St, City, State 12345',
  })
  @IsOptional()
  @IsString()
  address?: string;
}

// Parent Guardian DTO
export class ParentGuardianDto {
  @ApiProperty({
    description: 'Parent/Guardian name',
    example: 'Robert Doe',
  })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({
    description: 'Relationship to student',
    example: 'Father',
  })
  @IsString()
  @Length(1, 50)
  relationship: string;

  @ApiProperty({
    description: 'Phone number',
    example: '+1-555-123-9876',
  })
  @IsString()
  phone: string;

  @ApiPropertyOptional({
    description: 'Email address',
    example: 'robert.doe@email.com',
  })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({
    description: 'Occupation',
    example: 'Engineer',
  })
  @IsOptional()
  @IsString()
  @Length(0, 100)
  occupation?: string;

  @ApiPropertyOptional({
    description: 'Address',
    example: '789 Guardian Ave, City, State 12345',
  })
  @IsOptional()
  @IsString()
  address?: string;
}

// Previous Institution DTO
export class PreviousInstitution {
  @ApiProperty({
    description: 'Institution name',
    example: 'Community College of New York',
  })
  @IsString()
  @Length(1, 200)
  name: string;

  @ApiProperty({
    description: 'Degree earned',
    example: 'Associate of Arts',
  })
  @IsString()
  @Length(1, 100)
  degree: string;

  @ApiProperty({
    description: 'Field of study',
    example: 'General Studies',
  })
  @IsString()
  @Length(1, 100)
  fieldOfStudy: string;

  @ApiProperty({
    description: 'Graduation date',
    example: '2022-05-15',
  })
  @IsDateString()
  graduationDate: string;

  @ApiPropertyOptional({
    description: 'GPA earned',
    minimum: 0.0,
    maximum: 4.0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.0)
  @Max(4.0)
  gpa?: number;

  @ApiPropertyOptional({
    description: 'Credits transferred',
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  creditsTransferred?: number;
}

// Base Student Information
export class CreateStudentDto {
  @ApiProperty({
    description: 'Student institutional ID',
    example: 'STU2024001',
    pattern: '^STU[0-9]{7}$',
  })
  @IsString()
  @Matches(/^STU[0-9]{7}$/, {
    message: 'Student ID must follow format STU followed by 7 digits',
  })
  studentId: string;

  @ApiProperty({
    description: 'User account information',
  })
  @ValidateNested()
  @Type(() => CreateUserInfoDto)
  userInfo: CreateUserInfoDto;

  @ApiProperty({
    description: 'Department ID',
    example: 'dept-cs-001',
  })
  @IsString()
  departmentId: string;

  @ApiProperty({
    description: 'Program ID',
    example: 'prog-bs-cs-001',
  })
  @IsString()
  programId: string;

  @ApiProperty({
    description: 'Admission date',
    example: '2024-08-15',
  })
  @IsDateString()
  admissionDate: string;

  @ApiPropertyOptional({
    description: 'Expected graduation date',
    example: '2028-05-15',
  })
  @IsOptional()
  @IsDateString()
  expectedGradDate?: string;

  @ApiPropertyOptional({
    enum: AdmissionType,
    description: 'Type of admission',
    default: AdmissionType.REGULAR,
  })
  @IsOptional()
  @IsEnum(AdmissionType)
  admissionType?: AdmissionType;

  @ApiPropertyOptional({
    enum: EnrollmentType,
    description: 'Enrollment type',
    default: EnrollmentType.FULL_TIME,
  })
  @IsOptional()
  @IsEnum(EnrollmentType)
  enrollmentType?: EnrollmentType;

  @ApiPropertyOptional({
    enum: ResidencyStatus,
    description: 'Residency status for tuition purposes',
    default: ResidencyStatus.IN_STATE,
  })
  @IsOptional()
  @IsEnum(ResidencyStatus)
  residencyStatus?: ResidencyStatus;

  @ApiPropertyOptional({
    description: 'Previous institutions attended',
    type: [Object],
  })
  @IsOptional()
  @IsArray()
  previousInstitutions?: PreviousInstitution[];

  @ApiPropertyOptional({
    description: 'Number of transfer credits',
    minimum: 0,
    maximum: 200,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(200)
  transferCredits?: number;

  @ApiPropertyOptional({
    description: 'Emergency contact information',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => EmergencyContactDto)
  emergencyContact?: EmergencyContactDto;

  @ApiPropertyOptional({
    description: 'Parent/Guardian information',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ParentGuardianDto)
  parentGuardian?: ParentGuardianDto;

  @ApiPropertyOptional({
    description: 'Financial aid eligibility',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  financialAidEligible?: boolean;

  @ApiPropertyOptional({
    description: 'Administrative notes',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  notes?: string;
}

// Update User Profile DTO (defined before UpdateStudentDto to avoid circular reference)
export class UpdateUserProfileDto {
  @ApiPropertyOptional({
    description: 'First name',
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  firstName?: string;

  @ApiPropertyOptional({
    description: 'Last name',
  })
  @IsOptional()
  @IsString()
  @Length(1, 50)
  lastName?: string;

  @ApiPropertyOptional({
    description: 'Middle name',
  })
  @IsOptional()
  @IsString()
  @Length(0, 50)
  middleName?: string;

  @ApiPropertyOptional({
    description: 'Phone number',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Address',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({
    description: 'City',
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({
    description: 'State',
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional({
    description: 'ZIP code',
  })
  @IsOptional()
  @IsString()
  zipCode?: string;
}

export class UpdateStudentDto {
  @ApiPropertyOptional({
    description: 'Department ID',
  })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({
    description: 'Program ID',
  })
  @IsOptional()
  @IsString()
  programId?: string;

  @ApiPropertyOptional({
    description: 'Expected graduation date',
  })
  @IsOptional()
  @IsDateString()
  expectedGradDate?: string;

  @ApiPropertyOptional({
    enum: EnrollmentType,
    description: 'Enrollment type',
  })
  @IsOptional()
  @IsEnum(EnrollmentType)
  enrollmentType?: EnrollmentType;

  @ApiPropertyOptional({
    enum: ResidencyStatus,
    description: 'Residency status',
  })
  @IsOptional()
  @IsEnum(ResidencyStatus)
  residencyStatus?: ResidencyStatus;

  @ApiPropertyOptional({
    enum: StudentStatus,
    description: 'Student status',
  })
  @IsOptional()
  @IsEnum(StudentStatus)
  status?: StudentStatus;

  @ApiPropertyOptional({
    enum: AcademicStanding,
    description: 'Academic standing',
  })
  @IsOptional()
  @IsEnum(AcademicStanding)
  academicStanding?: AcademicStanding;

  @ApiPropertyOptional({
    description: 'Financial aid eligibility',
  })
  @IsOptional()
  @IsBoolean()
  financialAidEligible?: boolean;

  @ApiPropertyOptional({
    description: 'Emergency contact information',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => EmergencyContactDto)
  emergencyContact?: EmergencyContactDto;

  @ApiPropertyOptional({
    description: 'Parent/Guardian information',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => ParentGuardianDto)
  parentGuardian?: ParentGuardianDto;

  @ApiPropertyOptional({
    description: 'Administrative notes',
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  notes?: string;

  @ApiPropertyOptional({
    description: 'Profile information updates',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateUserProfileDto)
  profile?: UpdateUserProfileDto;
}

// Query DTOs
export class StudentSearchDto {
  @ApiPropertyOptional({
    description: 'Search term for name, email, or student ID',
    example: 'John',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;

  @ApiPropertyOptional({
    description: 'Department ID filter',
  })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({
    description: 'Program ID filter',
  })
  @IsOptional()
  @IsString()
  programId?: string;

  @ApiPropertyOptional({
    enum: StudentStatus,
    description: 'Student status filter',
  })
  @IsOptional()
  @IsEnum(StudentStatus)
  status?: StudentStatus;

  @ApiPropertyOptional({
    enum: AcademicStanding,
    description: 'Academic standing filter',
  })
  @IsOptional()
  @IsEnum(AcademicStanding)
  academicStanding?: AcademicStanding;

  @ApiPropertyOptional({
    enum: EnrollmentType,
    description: 'Enrollment type filter',
  })
  @IsOptional()
  @IsEnum(EnrollmentType)
  enrollmentType?: EnrollmentType;

  @ApiPropertyOptional({
    description: 'Admission year filter',
    example: 2024,
  })
  @IsOptional()
  @IsNumber()
  @Min(1900)
  @Max(2100)
  admissionYear?: number;

  @ApiPropertyOptional({
    description: 'Minimum GPA filter',
    minimum: 0.0,
    maximum: 4.0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.0)
  @Max(4.0)
  minGpa?: number;

  @ApiPropertyOptional({
    description: 'Maximum GPA filter',
    minimum: 0.0,
    maximum: 4.0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.0)
  @Max(4.0)
  maxGpa?: number;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    minimum: 1,
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    minimum: 1,
    maximum: 100,
    default: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'lastName',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: ['asc', 'desc'],
    default: 'asc',
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'asc';
}

// Response DTOs
export class StudentResponseDto {
  @ApiProperty({ description: 'Student ID' })
  id: string;

  @ApiProperty({ description: 'Institutional student ID' })
  studentId: string;

  @ApiProperty({ description: 'Student status' })
  status: StudentStatus;

  @ApiProperty({ description: 'Academic standing' })
  academicStanding: AcademicStanding;

  @ApiProperty({ description: 'Admission date' })
  admissionDate: Date;

  @ApiPropertyOptional({ description: 'Expected graduation date' })
  expectedGradDate?: Date;

  @ApiPropertyOptional({ description: 'Graduation date' })
  graduationDate?: Date;

  @ApiProperty({ description: 'Current GPA' })
  gpa: number;

  @ApiProperty({ description: 'Cumulative GPA' })
  cumulativeGPA: number;

  @ApiProperty({ description: 'Total credits' })
  totalCredits: number;

  @ApiProperty({ description: 'Completed credits' })
  completedCredits: number;

  @ApiProperty({ description: 'Enrollment type' })
  enrollmentType: EnrollmentType;

  @ApiProperty({ description: 'Residency status' })
  residencyStatus: ResidencyStatus;

  @ApiProperty({ description: 'User profile information' })
  user: {
    id: string;
    email: string;
    profile: {
      firstName: string;
      lastName: string;
      middleName?: string;
      phone?: string;
      dateOfBirth?: Date;
      gender?: Gender;
      address?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      country: string;
      avatar?: string;
    };
  };

  @ApiProperty({ description: 'Department information' })
  department: {
    id: string;
    code: string;
    name: string;
  };

  @ApiProperty({ description: 'Program information' })
  program: {
    id: string;
    code: string;
    name: string;
    degreeType: DegreeType;
    creditHours: number;
  };

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt: Date;
}

export class StudentListResponseDto {
  @ApiProperty({ type: [StudentResponseDto], description: 'List of students' })
  students: StudentResponseDto[];

  @ApiProperty({ description: 'Pagination information' })
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// File Upload DTOs
export class UploadFileDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'File to upload',
  })
  file: any;

  @ApiPropertyOptional({
    description: 'File description',
    example: 'Transcript from previous institution',
  })
  @IsOptional()
  @IsString()
  @Length(0, 200)
  description?: string;

  @ApiPropertyOptional({
    description: 'File category',
    example: 'transcript',
  })
  @IsOptional()
  @IsString()
  @Length(0, 50)
  category?: string;
}

// Import/Export DTOs
export class BulkImportDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    description: 'CSV or Excel file containing student data',
  })
  file: any;

  @ApiPropertyOptional({
    description: 'Skip validation errors and import valid records',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  skipErrors?: boolean;
}

export class ImportResultDto {
  @ApiProperty({ description: 'Number of successful imports' })
  successCount: number;

  @ApiProperty({ description: 'Number of failed imports' })
  errorCount: number;

  @ApiProperty({ description: 'List of validation errors' })
  errors: Array<{
    row: number;
    field: string;
    message: string;
    value: any;
  }>;

  @ApiProperty({ description: 'List of successfully imported student IDs' })
  importedStudents: string[];
}

export class ExportOptionsDto {
  @ApiPropertyOptional({
    description: 'Export format',
    enum: ['csv', 'excel'],
    default: 'csv',
  })
  @IsOptional()
  @IsString()
  format?: 'csv' | 'excel' = 'csv';

  @ApiPropertyOptional({
    description: 'Fields to include in export',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fields?: string[];

  @ApiPropertyOptional({
    description: 'Filter criteria (same as search)',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => StudentSearchDto)
  filters?: StudentSearchDto;
}

// File Upload DTOs
export class StudentFileUploadDto {
  @ApiPropertyOptional({
    description: 'File description',
    example: 'Profile photo',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'File category',
    example: 'profile',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({
    description: 'Whether file is public',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

// Import/Export DTOs
export class StudentImportDto {
  @ApiProperty({
    description: 'Import mode - create new, update existing, or upsert',
    enum: ['create', 'update', 'upsert'],
    default: 'create',
  })
  @IsEnum(['create', 'update', 'upsert'])
  mode: 'create' | 'update' | 'upsert';

  @ApiPropertyOptional({
    description: 'Whether to validate data before import',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  validateData?: boolean;

  @ApiPropertyOptional({
    description: 'Whether to skip invalid rows',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  skipInvalidRows?: boolean;

  @ApiPropertyOptional({
    description: 'Batch size for processing',
    default: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  batchSize?: number;
}

export class StudentExportDto {
  @ApiProperty({
    description: 'Export format',
    enum: ['csv', 'xlsx', 'pdf'],
    default: 'csv',
  })
  @IsEnum(['csv', 'xlsx', 'pdf'])
  format: 'csv' | 'xlsx' | 'pdf';

  @ApiPropertyOptional({
    description: 'Fields to include in export',
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fields?: string[];

  @ApiPropertyOptional({
    description: 'Filter criteria (same as search)',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => StudentSearchDto)
  filters?: StudentSearchDto;

  @ApiPropertyOptional({
    description: 'Whether to include academic records',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  includeAcademicRecords?: boolean;

  @ApiPropertyOptional({
    description: 'Whether to include user information',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  includeUserInfo?: boolean;
}

// Bulk Action DTOs
export class StudentBulkActionDto {
  @ApiProperty({
    description: 'Action to perform',
    enum: ['activate', 'deactivate', 'graduate', 'transfer', 'delete', 'updateStatus'],
  })
  @IsEnum(['activate', 'deactivate', 'graduate', 'transfer', 'delete', 'updateStatus'])
  action: 'activate' | 'deactivate' | 'graduate' | 'transfer' | 'delete' | 'updateStatus';

  @ApiProperty({
    description: 'Student IDs to apply action to',
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  studentIds: string[];

  @ApiPropertyOptional({
    description: 'Action parameters (varies by action)',
  })
  @IsOptional()
  @IsObject()
  parameters?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Reason for the action',
  })
  @IsOptional()
  @IsString()
  reason?: string;
}