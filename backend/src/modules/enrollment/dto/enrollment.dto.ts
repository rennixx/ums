import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsArray,
  IsInt,
  Min,
  Max,
  IsDateString,
  ValidateNested,
  IsNumber,
  IsUUID,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  EnrollmentStatus,
  EnrollmentAction,
  PriorityType,
  WaitlistStatus,
  CartStatus,
  ConflictType,
  ConflictSeverity,
} from '@prisma/client';

// Core Enrollment DTOs
export class CreateEnrollmentDto {
  @ApiProperty({
    description: 'Student ID for enrollment',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  studentId: string;

  @ApiProperty({
    description: 'Section ID to enroll in',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  sectionId: string;

  @ApiPropertyOptional({
    description: 'Override enrollment validations (admin only)',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  bypassValidation?: boolean;

  @ApiPropertyOptional({
    description: 'Reason for validation bypass',
    example: 'Dean approval for prerequisite waiver',
  })
  @IsOptional()
  @IsString()
  bypassReason?: string;

  @ApiPropertyOptional({
    description: 'Add to waitlist if section is full',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  allowWaitlist?: boolean = true;

  @ApiPropertyOptional({
    description: 'Priority type for waitlist placement',
    enum: PriorityType,
    example: PriorityType.STANDARD,
  })
  @IsOptional()
  @IsEnum(PriorityType)
  priorityType?: PriorityType = PriorityType.STANDARD;
}

export class UpdateEnrollmentDto {
  @ApiPropertyOptional({
    description: 'New enrollment status',
    enum: EnrollmentStatus,
    example: EnrollmentStatus.DROPPED,
  })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({
    description: 'Reason for status change',
    example: 'Student requested drop',
  })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({
    description: 'Effective date for status change',
    example: '2024-01-15T00:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  effectiveDate?: string;
}

export class EnrollmentResponseDto {
  @ApiProperty({
    description: 'Enrollment ID',
    example: 'clpv8k123abc456def789xyz',
  })
  id: string;

  @ApiProperty({
    description: 'Student ID',
    example: 'clpv8k123abc456def789xyz',
  })
  studentId: string;

  @ApiProperty({
    description: 'Section ID',
    example: 'clpv8k123abc456def789xyz',
  })
  sectionId: string;

  @ApiProperty({
    description: 'Current enrollment status',
    enum: EnrollmentStatus,
    example: EnrollmentStatus.ENROLLED,
  })
  status: EnrollmentStatus;

  @ApiProperty({
    description: 'Enrollment date',
    example: '2024-01-15T09:00:00Z',
  })
  enrolledAt: Date;

  @ApiPropertyOptional({
    description: 'Drop date (if applicable)',
    example: '2024-02-15T09:00:00Z',
  })
  droppedAt?: Date;

  @ApiProperty({
    description: 'Created date',
    example: '2024-01-15T09:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last updated date',
    example: '2024-01-15T09:00:00Z',
  })
  updatedAt: Date;

  @ApiPropertyOptional({
    description: 'Student information',
  })
  student?: {
    id: string;
    studentId: string;
    user: {
      profile: {
        firstName: string;
        lastName: string;
        email: string;
      };
    };
  };

  @ApiPropertyOptional({
    description: 'Section information',
  })
  section?: {
    id: string;
    sectionCode: string;
    capacity: number;
    course: {
      id: string;
      code: string;
      name: string;
      creditHours: number;
    };
  };
}

// Enrollment Search and Filter DTOs
export class EnrollmentSearchDto {
  @ApiPropertyOptional({
    description: 'Student ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiPropertyOptional({
    description: 'Section ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  sectionId?: string;

  @ApiPropertyOptional({
    description: 'Course ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiPropertyOptional({
    description: 'Semester ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  semesterId?: string;

  @ApiPropertyOptional({
    description: 'Department ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({
    description: 'Enrollment status filter',
    enum: EnrollmentStatus,
    example: EnrollmentStatus.ENROLLED,
  })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({
    description: 'Start date for enrollment date range',
    example: '2024-01-01T00:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for enrollment date range',
    example: '2024-12-31T23:59:59Z',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Include related data',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  includeStudent?: boolean = false;

  @ApiPropertyOptional({
    description: 'Include section and course data',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  includeSection?: boolean = false;

  @ApiPropertyOptional({
    description: 'Include grades data',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  includeGrades?: boolean = false;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'enrolledAt',
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'enrolledAt';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'desc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'desc';
}

// Batch Enrollment DTOs
export class BatchEnrollmentDto {
  @ApiProperty({
    description: 'List of enrollments to process',
    type: [CreateEnrollmentDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEnrollmentDto)
  enrollments: CreateEnrollmentDto[];

  @ApiPropertyOptional({
    description: 'Continue processing on validation errors',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  continueOnError?: boolean = false;

  @ApiPropertyOptional({
    description: 'Notify students of enrollment status',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  sendNotifications?: boolean = true;
}

export class BatchEnrollmentResultDto {
  @ApiProperty({
    description: 'Total number of enrollments processed',
    example: 25,
  })
  totalProcessed: number;

  @ApiProperty({
    description: 'Number of successful enrollments',
    example: 20,
  })
  successful: number;

  @ApiProperty({
    description: 'Number of failed enrollments',
    example: 3,
  })
  failed: number;

  @ApiProperty({
    description: 'Number of enrollments added to waitlist',
    example: 2,
  })
  waitlisted: number;

  @ApiProperty({
    description: 'Detailed results for each enrollment attempt',
    type: 'object',
    isArray: true,
  })
  results: Array<{
    studentId: string;
    sectionId: string;
    status: 'success' | 'failed' | 'waitlisted';
    enrollmentId?: string;
    waitlistId?: string;
    error?: string;
    warnings?: string[];
  }>;
}

// Enrollment Validation DTOs
export class EnrollmentValidationRequestDto {
  @ApiProperty({
    description: 'Student ID to validate',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  studentId: string;

  @ApiProperty({
    description: 'Section ID to validate enrollment for',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  sectionId: string;

  @ApiPropertyOptional({
    description: 'Skip specific validation types',
    example: ['FINANCIAL_CLEARANCE'],
    enum: ['PREREQUISITES', 'COREQUISITES', 'CREDIT_LIMITS', 'SCHEDULE_CONFLICTS', 'FINANCIAL_CLEARANCE', 'ACADEMIC_STANDING', 'CAPACITY_CHECK'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skipValidations?: string[];
}

export class ValidationIssueDto {
  @ApiProperty({
    description: 'Type of validation issue',
    example: 'PREREQUISITE_NOT_MET',
  })
  type: string;

  @ApiProperty({
    description: 'Severity level',
    example: 'ERROR',
    enum: ['ERROR', 'WARNING', 'INFO'],
  })
  severity: 'ERROR' | 'WARNING' | 'INFO';

  @ApiProperty({
    description: 'Human-readable description',
    example: 'Student has not completed required prerequisite CS101',
  })
  message: string;

  @ApiPropertyOptional({
    description: 'Related course or section',
    example: 'CS101',
  })
  relatedCourse?: string;

  @ApiPropertyOptional({
    description: 'Suggested resolution',
    example: 'Complete CS101 before enrolling in CS201',
  })
  suggestion?: string;

  @ApiPropertyOptional({
    description: 'Can this issue be bypassed?',
    example: false,
  })
  bypassable?: boolean;
}

export class EnrollmentValidationResultDto {
  @ApiProperty({
    description: 'Overall validation result',
    example: false,
  })
  isValid: boolean;

  @ApiProperty({
    description: 'Can student be enrolled despite issues?',
    example: false,
  })
  canEnroll: boolean;

  @ApiProperty({
    description: 'Can student be added to waitlist?',
    example: true,
  })
  canWaitlist: boolean;

  @ApiProperty({
    description: 'Detailed validation issues',
    type: [ValidationIssueDto],
  })
  issues: ValidationIssueDto[];

  @ApiProperty({
    description: 'Validation warnings (non-blocking)',
    type: [ValidationIssueDto],
  })
  warnings: ValidationIssueDto[];

  @ApiProperty({
    description: 'Current section capacity information',
  })
  capacity: {
    current: number;
    maximum: number;
    waitlistCount: number;
    available: number;
  };

  @ApiProperty({
    description: 'Student enrollment summary',
  })
  studentSummary: {
    totalCredits: number;
    maxCredits: number;
    currentEnrollments: number;
    gpa: number;
    academicStanding: string;
    financialHolds: string[];
  };

  @ApiPropertyOptional({
    description: 'Estimated waitlist position if applicable',
    example: 5,
  })
  waitlistPosition?: number;
}

// Missing DTOs
export class EnrollmentListDto {
  @ApiProperty({
    description: 'Student ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiProperty({
    description: 'Section ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  sectionId?: string;

  @ApiPropertyOptional({
    enum: EnrollmentStatus,
    description: 'Enrollment status filter',
  })
  @IsOptional()
  @IsEnum(EnrollmentStatus)
  status?: EnrollmentStatus;

  @ApiPropertyOptional({
    description: 'Page number',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Items per page',
    example: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class BulkEnrollmentDto {
  @ApiProperty({
    description: 'Array of enrollment requests',
    type: [CreateEnrollmentDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEnrollmentDto)
  enrollments: CreateEnrollmentDto[];

  @ApiPropertyOptional({
    description: 'Continue processing on validation errors',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  continueOnError?: boolean;
}

export class DropEnrollmentDto {
  @ApiProperty({
    description: 'Enrollment ID to drop',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  enrollmentId: string;

  @ApiPropertyOptional({
    description: 'Reason for dropping',
    example: 'Schedule conflict',
  })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({
    description: 'Administrative drop (bypass restrictions)',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  adminDrop?: boolean;
}

export class WaitlistResponseDto {
  @ApiProperty({
    description: 'Waitlist entry ID',
    example: 'clpv8k123abc456def789xyz',
  })
  id: string;

  @ApiProperty({
    description: 'Student ID',
    example: 'clpv8k123abc456def789xyz',
  })
  studentId: string;

  @ApiProperty({
    description: 'Section ID',
    example: 'clpv8k123abc456def789xyz',
  })
  sectionId: string;

  @ApiProperty({
    description: 'Current position in waitlist',
    example: 3,
  })
  position: number;

  @ApiProperty({
    description: 'Priority level',
    example: 5,
  })
  priority: number;

  @ApiProperty({
    description: 'Date joined waitlist',
  })
  joinedAt: Date;

  @ApiPropertyOptional({
    enum: WaitlistStatus,
    description: 'Waitlist status',
  })
  status?: WaitlistStatus;
}

export class EnrollmentValidationResponseDto extends EnrollmentValidationResultDto {
  @ApiProperty({
    description: 'Validation timestamp',
  })
  validatedAt: Date;
}