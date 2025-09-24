import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsInt,
  Min,
  Max,
  IsUUID,
  IsDateString,
  IsArray,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WaitlistStatus, PriorityType } from '@prisma/client';

// Waitlist Management DTOs
export class AddToWaitlistDto {
  @ApiProperty({
    description: 'Student ID for waitlist',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  studentId: string;

  @ApiProperty({
    description: 'Section ID for waitlist',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  sectionId: string;

  @ApiPropertyOptional({
    description: 'Priority type for waitlist position',
    enum: PriorityType,
    example: PriorityType.STANDARD,
  })
  @IsOptional()
  @IsEnum(PriorityType)
  priorityType?: PriorityType = PriorityType.STANDARD;

  @ApiPropertyOptional({
    description: 'Reason for waitlist priority',
    example: 'Required for graduation',
  })
  @IsOptional()
  @IsString()
  priorityReason?: string;
}

export class UpdateWaitlistDto {
  @ApiPropertyOptional({
    description: 'New waitlist status',
    enum: WaitlistStatus,
    example: WaitlistStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(WaitlistStatus)
  status?: WaitlistStatus;

  @ApiPropertyOptional({
    description: 'New priority type',
    enum: PriorityType,
    example: PriorityType.HONORS,
  })
  @IsOptional()
  @IsEnum(PriorityType)
  priorityType?: PriorityType;

  @ApiPropertyOptional({
    description: 'Reason for priority change',
    example: 'Updated academic standing',
  })
  @IsOptional()
  @IsString()
  priorityReason?: string;

  @ApiPropertyOptional({
    description: 'Notes for waitlist entry',
    example: 'Student contacted for status update',
  })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class WaitlistSearchDto {
  @ApiPropertyOptional({
    description: 'Section ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  sectionId?: string;

  @ApiPropertyOptional({
    description: 'Student ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  studentId?: string;

  @ApiPropertyOptional({
    description: 'Course ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  courseId?: string;

  @ApiPropertyOptional({
    description: 'Semester ID filter',
    example: 'clpv8k123abc456def789xyz',
  })
  @IsOptional()
  @IsString()
  @IsUUID()
  semesterId?: string;

  @ApiPropertyOptional({
    description: 'Waitlist status filter',
    enum: WaitlistStatus,
    example: WaitlistStatus.ACTIVE,
  })
  @IsOptional()
  @IsEnum(WaitlistStatus)
  status?: WaitlistStatus;

  @ApiPropertyOptional({
    description: 'Priority type filter',
    enum: PriorityType,
    example: PriorityType.STANDARD,
  })
  @IsOptional()
  @IsEnum(PriorityType)
  priorityType?: PriorityType;

  @ApiPropertyOptional({
    description: 'Start date for added date range',
    example: '2024-01-01T00:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'End date for added date range',
    example: '2024-12-31T23:59:59Z',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Minimum position filter',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  minPosition?: number;

  @ApiPropertyOptional({
    description: 'Maximum position filter',
    example: 10,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxPosition?: number;

  @ApiPropertyOptional({
    description: 'Include student information',
    example: true,
  })
  @IsOptional()
  includeStudent?: boolean = false;

  @ApiPropertyOptional({
    description: 'Include section information',
    example: true,
  })
  @IsOptional()
  includeSection?: boolean = false;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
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
  limit?: number = 20;

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'position',
  })
  @IsOptional()
  @IsString()
  sortBy?: string = 'position';

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'asc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc' = 'asc';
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
    description: 'Current waitlist status',
    enum: WaitlistStatus,
    example: WaitlistStatus.ACTIVE,
  })
  status: WaitlistStatus;

  @ApiProperty({
    description: 'Priority type',
    enum: PriorityType,
    example: PriorityType.STANDARD,
  })
  priorityType: PriorityType;

  @ApiProperty({
    description: 'Current position in waitlist',
    example: 3,
  })
  position: number;

  @ApiProperty({
    description: 'Date added to waitlist',
    example: '2024-01-15T09:00:00Z',
  })
  addedAt: Date;

  @ApiPropertyOptional({
    description: 'Estimated enrollment date',
    example: '2024-01-20T09:00:00Z',
  })
  estimatedEnrollmentDate?: Date;

  @ApiPropertyOptional({
    description: 'Reason for priority level',
    example: 'Senior status',
  })
  priorityReason?: string;

  @ApiPropertyOptional({
    description: 'Additional notes',
    example: 'Student contacted on 1/15',
  })
  notes?: string;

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
        phone?: string;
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
    enrolled: number;
    waitlistCount: number;
    course: {
      id: string;
      code: string;
      name: string;
      creditHours: number;
    };
    semester: {
      id: string;
      name: string;
      type: string;
      startDate: Date;
      endDate: Date;
    };
  };
}

export class ProcessWaitlistDto {
  @ApiPropertyOptional({
    description: 'Section IDs to process waitlists for',
    type: [String],
    example: ['clpv8k123abc456def789xyz'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @IsUUID(undefined, { each: true })
  sectionIds?: string[];

  @ApiPropertyOptional({
    description: 'Maximum number of students to enroll per section',
    example: 5,
    minimum: 1,
    maximum: 50,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  maxEnrollmentsPerSection?: number = 10;

  @ApiPropertyOptional({
    description: 'Send notifications to enrolled students',
    example: true,
  })
  @IsOptional()
  sendNotifications?: boolean = true;

  @ApiPropertyOptional({
    description: 'Skip validation checks for automatic enrollment',
    example: false,
  })
  @IsOptional()
  skipValidation?: boolean = false;
}

export class WaitlistProcessResultDto {
  @ApiProperty({
    description: 'Total waitlist entries processed',
    example: 15,
  })
  totalProcessed: number;

  @ApiProperty({
    description: 'Students successfully enrolled from waitlist',
    example: 8,
  })
  enrolled: number;

  @ApiProperty({
    description: 'Students remaining on waitlist',
    example: 5,
  })
  remaining: number;

  @ApiProperty({
    description: 'Enrollment attempts that failed',
    example: 2,
  })
  failed: number;

  @ApiProperty({
    description: 'Detailed results by section',
    type: 'object',
    isArray: true,
  })
  sectionResults: Array<{
    sectionId: string;
    sectionCode: string;
    courseCode: string;
    processed: number;
    enrolled: number;
    failed: number;
    results: Array<{
      waitlistId: string;
      studentId: string;
      position: number;
      status: 'enrolled' | 'failed' | 'skipped';
      enrollmentId?: string;
      error?: string;
    }>;
  }>;

  @ApiPropertyOptional({
    description: 'Overall processing errors',
    type: [String],
  })
  errors?: string[];
}