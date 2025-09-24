import {
  IsString,
  IsNumber,
  IsOptional,
  IsBoolean,
  IsEnum,
  IsDateString,
  IsArray,
  ValidateNested,
  Min,
  Max,
  Length,
  IsObject,
  IsDecimal,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CourseLevel,
  CourseStatus,
  ApprovalStatus,
  CourseType,
  DayOfWeek,
  ScheduleType,
  FacultyRole,
  SemesterType,
} from '@prisma/client';

import { PrerequisiteDto, CorequisiteDto } from './prerequisite.dto';

export class LearningOutcomeDto {
  @ApiProperty({
    description: 'Learning outcome description',
    example: 'Students will be able to analyze complex algorithms',
  })
  @IsString()
  @Length(10, 500)
  description: string;

  @ApiPropertyOptional({
    description: 'Bloom\'s taxonomy level',
    example: 'Analyze',
  })
  @IsOptional()
  @IsString()
  taxonomyLevel?: string;

  @ApiPropertyOptional({
    description: 'Assessment methods for this outcome',
    example: ['Exam', 'Project'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  assessmentMethods?: string[];
}

export class TextbookDto {
  @ApiProperty({
    description: 'Book title',
    example: 'Introduction to Algorithms',
  })
  @IsString()
  @Length(1, 200)
  title: string;

  @ApiProperty({
    description: 'Author(s)',
    example: 'Thomas H. Cormen, Charles E. Leiserson',
  })
  @IsString()
  @Length(1, 200)
  author: string;

  @ApiPropertyOptional({
    description: 'Edition',
    example: '4th Edition',
  })
  @IsOptional()
  @IsString()
  edition?: string;

  @ApiPropertyOptional({
    description: 'ISBN',
    example: '978-0262046305',
  })
  @IsOptional()
  @IsString()
  isbn?: string;

  @ApiProperty({
    description: 'Whether the book is required or recommended',
    default: true,
  })
  @IsBoolean()
  isRequired: boolean;

  @ApiPropertyOptional({
    description: 'Publisher',
    example: 'MIT Press',
  })
  @IsOptional()
  @IsString()
  publisher?: string;

  @ApiPropertyOptional({
    description: 'Publication year',
    example: 2022,
  })
  @IsOptional()
  @IsNumber()
  year?: number;
}

export class AssessmentMethodDto {
  @ApiProperty({
    description: 'Assessment type',
    example: 'Midterm Exam',
  })
  @IsString()
  @Length(1, 100)
  type: string;

  @ApiProperty({
    description: 'Weight percentage',
    example: 25,
    minimum: 0,
    maximum: 100,
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  weight: number;

  @ApiPropertyOptional({
    description: 'Description of assessment',
    example: 'Comprehensive exam covering chapters 1-8',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

export class CourseFeeDto {
  @ApiProperty({
    description: 'Fee type',
    example: 'Lab Fee',
  })
  @IsString()
  @Length(1, 100)
  type: string;

  @ApiProperty({
    description: 'Fee amount',
    example: 50.00,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  amount: number;

  @ApiPropertyOptional({
    description: 'Fee description',
    example: 'Materials and equipment usage fee for laboratory work',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

// Course DTOs
export class CreateCourseDto {
  @ApiProperty({
    description: 'Department ID',
    example: 'dept-cs-001',
  })
  @IsString()
  departmentId: string;

  @ApiProperty({
    description: 'Course code',
    example: 'CS101',
    pattern: '^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$',
  })
  @IsString()
  @Length(5, 8)
  code: string;

  @ApiProperty({
    description: 'Course name',
    example: 'Introduction to Computer Science',
    minLength: 5,
    maxLength: 200,
  })
  @IsString()
  @Length(5, 200)
  name: string;

  @ApiPropertyOptional({
    description: 'Course description',
    example: 'An introduction to the fundamental concepts of computer science...',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 2000)
  description?: string;

  @ApiProperty({
    description: 'Credit hours',
    example: 3,
    minimum: 0,
    maximum: 12,
  })
  @IsNumber()
  @Min(0)
  @Max(12)
  creditHours: number;

  @ApiPropertyOptional({
    description: 'Contact hours per week',
    example: 3,
    minimum: 0,
    maximum: 40,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(40)
  contactHours?: number;

  @ApiPropertyOptional({
    description: 'Minimum capacity to run the course',
    example: 5,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  minCapacity?: number;

  @ApiPropertyOptional({
    description: 'Maximum enrollment capacity',
    example: 30,
    minimum: 1,
    maximum: 500,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(500)
  maxCapacity?: number;

  @ApiPropertyOptional({
    enum: CourseLevel,
    description: 'Course level',
    default: CourseLevel.UNDERGRADUATE,
  })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiPropertyOptional({
    description: 'Effective date when course becomes active',
    example: '2024-08-15',
  })
  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @ApiPropertyOptional({
    description: 'Course expiration date',
    example: '2028-08-15',
  })
  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @ApiPropertyOptional({
    description: 'Syllabus content or URL',
    maxLength: 10000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 10000)
  syllabus?: string;

  @ApiPropertyOptional({
    description: 'Learning outcomes',
    type: [LearningOutcomeDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LearningOutcomeDto)
  learningOutcomes?: LearningOutcomeDto[];

  @ApiPropertyOptional({
    description: 'Assessment methods and weights',
    type: [AssessmentMethodDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AssessmentMethodDto)
  assessmentMethods?: AssessmentMethodDto[];

  @ApiPropertyOptional({
    description: 'Required and recommended textbooks',
    type: [TextbookDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TextbookDto)
  textbooks?: TextbookDto[];

  @ApiPropertyOptional({
    description: 'Prerequisites',
    type: [PrerequisiteDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PrerequisiteDto)
  prerequisites?: PrerequisiteDto[];

  @ApiPropertyOptional({
    description: 'Corequisites',
    type: [CorequisiteDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CorequisiteDto)
  corequisites?: CorequisiteDto[];

  @ApiPropertyOptional({
    description: 'Additional course fees',
    type: [CourseFeeDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CourseFeeDto)
  fees?: CourseFeeDto[];

  @ApiPropertyOptional({
    description: 'Human-readable prerequisite description',
    example: 'CS100 with minimum grade of C, or instructor permission',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  prerequisitesText?: string;

  @ApiPropertyOptional({
    description: 'Human-readable corequisite description',
    example: 'Must be taken concurrently with CS101L',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  corequisitesText?: string;
}

export class UpdateCourseDto {
  @ApiPropertyOptional({
    description: 'Course code',
    example: 'CS101',
    pattern: '^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$',
  })
  @IsOptional()
  @IsString()
  @Length(5, 8)
  code?: string;

  @ApiPropertyOptional({
    description: 'Course code (alias)',
    example: 'CS101',
    pattern: '^[A-Z]{2,4}[0-9]{3,4}[A-Z]?$',
  })
  @IsOptional()
  @IsString()
  @Length(5, 8)
  courseCode?: string;

  @ApiPropertyOptional({
    description: 'Department ID',
    example: 'dept-cs-001',
  })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({
    description: 'Course name',
    minLength: 5,
    maxLength: 200,
  })
  @IsOptional()
  @IsString()
  @Length(5, 200)
  name?: string;

  @ApiPropertyOptional({
    description: 'Course description',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 2000)
  description?: string;

  @ApiPropertyOptional({
    description: 'Credit hours',
    minimum: 0,
    maximum: 12,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(12)
  creditHours?: number;

  @ApiPropertyOptional({
    description: 'Contact hours per week',
    minimum: 0,
    maximum: 40,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(40)
  contactHours?: number;

  @ApiPropertyOptional({
    description: 'Minimum capacity',
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  minCapacity?: number;

  @ApiPropertyOptional({
    description: 'Maximum capacity',
    minimum: 1,
    maximum: 500,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(500)
  maxCapacity?: number;

  @ApiPropertyOptional({
    enum: CourseLevel,
    description: 'Course level',
  })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiPropertyOptional({
    enum: CourseStatus,
    description: 'Course status',
  })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;

  @ApiPropertyOptional({
    description: 'Effective date',
  })
  @IsOptional()
  @IsDateString()
  effectiveDate?: string;

  @ApiPropertyOptional({
    description: 'Expiration date',
  })
  @IsOptional()
  @IsDateString()
  expirationDate?: string;

  @ApiPropertyOptional({
    description: 'Syllabus content',
    maxLength: 10000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 10000)
  syllabus?: string;

  @ApiPropertyOptional({
    description: 'Learning outcomes',
    type: [LearningOutcomeDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LearningOutcomeDto)
  learningOutcomes?: LearningOutcomeDto[];

  @ApiPropertyOptional({
    description: 'Assessment methods',
    type: [AssessmentMethodDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AssessmentMethodDto)
  assessmentMethods?: AssessmentMethodDto[];

  @ApiPropertyOptional({
    description: 'Textbooks',
    type: [TextbookDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TextbookDto)
  textbooks?: TextbookDto[];

  @ApiPropertyOptional({
    description: 'Course fees',
    type: [CourseFeeDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CourseFeeDto)
  fees?: CourseFeeDto[];

  @ApiPropertyOptional({
    description: 'Prerequisites text',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  prerequisitesText?: string;

  @ApiPropertyOptional({
    description: 'Corequisites text',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  corequisitesText?: string;
}

// Search and Query DTOs
export class CourseSearchDto {
  @ApiPropertyOptional({
    description: 'Search term for course code or name',
    example: 'CS101',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  query?: string;

  @ApiPropertyOptional({
    description: 'General search term',
    example: 'computer science',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;

  @ApiPropertyOptional({
    enum: ApprovalStatus,
    description: 'Course approval status filter',
  })
  @IsOptional()
  @IsEnum(ApprovalStatus)
  approvalStatus?: ApprovalStatus;

  @ApiPropertyOptional({
    description: 'Semester ID filter',
    example: 'semester-123',
  })
  @IsOptional()
  @IsString()
  semester?: string;

  @ApiPropertyOptional({
    description: 'Include schedules in results',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  includeSchedules?: boolean;

  @ApiPropertyOptional({
    description: 'Department ID filter',
    example: 'dept-cs-001',
  })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({
    enum: CourseLevel,
    description: 'Course level filter',
  })
  @IsOptional()
  @IsEnum(CourseLevel)
  level?: CourseLevel;

  @ApiPropertyOptional({
    enum: CourseStatus,
    description: 'Course status filter',
  })
  @IsOptional()
  @IsEnum(CourseStatus)
  status?: CourseStatus;

  @ApiPropertyOptional({
    description: 'Minimum credit hours',
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minCreditHours?: number;

  @ApiPropertyOptional({
    description: 'Maximum credit hours',
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxCreditHours?: number;

  @ApiPropertyOptional({
    description: 'Filter by courses with available capacity',
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  hasCapacity?: boolean;

  @ApiPropertyOptional({
    description: 'Filter by prerequisite course ID',
    example: 'course-123',
  })
  @IsOptional()
  @IsString()
  hasPrerequisite?: string;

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

  @ApiPropertyOptional({
    description: 'Sort field',
    example: 'code',
    enum: ['code', 'name', 'creditHours', 'level', 'createdAt'],
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({
    description: 'Sort order',
    example: 'asc',
    enum: ['asc', 'desc'],
  })
  @IsOptional()
  @IsString()
  sortOrder?: 'asc' | 'desc';
}

// Program Course DTOs
export class ProgramCourseDto {
  @ApiProperty({
    description: 'Program ID',
    example: 'prog-bs-cs-001',
  })
  @IsString()
  programId: string;

  @ApiProperty({
    description: 'Course ID',
    example: 'course-cs101-001',
  })
  @IsString()
  courseId: string;

  @ApiPropertyOptional({
    enum: CourseType,
    description: 'Course type in program',
    default: CourseType.REQUIRED,
  })
  @IsOptional()
  @IsEnum(CourseType)
  type?: CourseType;

  @ApiPropertyOptional({
    description: 'Recommended year level',
    example: 1,
    minimum: 1,
    maximum: 8,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(8)
  yearLevel?: number;

  @ApiPropertyOptional({
    enum: SemesterType,
    description: 'Recommended semester',
  })
  @IsOptional()
  @IsEnum(SemesterType)
  semesterType?: SemesterType;
}

// Faculty Workload DTOs
export class FacultyWorkloadDto {
  @ApiProperty({
    description: 'Faculty ID',
    example: 'faculty-001',
  })
  @IsString()
  facultyId: string;

  @ApiProperty({
    description: 'Course ID',
    example: 'course-cs101-001',
  })
  @IsString()
  courseId: string;

  @ApiProperty({
    description: 'Semester ID',
    example: 'semester-fall-2024',
  })
  @IsString()
  semesterId: string;

  @ApiPropertyOptional({
    enum: FacultyRole,
    description: 'Faculty role for this course',
    default: FacultyRole.INSTRUCTOR,
  })
  @IsOptional()
  @IsEnum(FacultyRole)
  role?: FacultyRole;

  @ApiProperty({
    description: 'Workload hours',
    example: 3.0,
    minimum: 0,
    maximum: 40,
  })
  @IsNumber()
  @Min(0)
  @Max(40)
  workloadHours: number;
}

// Response DTOs
export class CourseResponseDto {
  @ApiProperty({
    description: 'Course ID',
    example: 'course-cs101-001',
  })
  id: string;

  @ApiProperty({
    description: 'Department ID',
    example: 'dept-cs-001',
  })
  departmentId: string;

  @ApiProperty({
    description: 'Course code',
    example: 'CS101',
  })
  code: string;

  @ApiProperty({
    description: 'Course code (alias)',
    example: 'CS101',
  })
  courseCode: string;

  @ApiProperty({
    description: 'Course name',
    example: 'Introduction to Computer Science',
  })
  name: string;

  @ApiPropertyOptional({
    description: 'Course description',
  })
  description?: string;

  @ApiProperty({
    description: 'Credit hours',
    example: 3,
  })
  creditHours: number;

  @ApiPropertyOptional({
    description: 'Contact hours per week',
    example: 3,
  })
  contactHours?: number;

  @ApiProperty({
    description: 'Minimum capacity',
    example: 5,
  })
  minCapacity: number;

  @ApiProperty({
    description: 'Maximum capacity',
    example: 30,
  })
  maxCapacity: number;

  @ApiProperty({
    enum: CourseLevel,
    description: 'Course level',
  })
  level: CourseLevel;

  @ApiProperty({
    enum: CourseStatus,
    description: 'Course status',
  })
  status: CourseStatus;

  @ApiProperty({
    enum: ApprovalStatus,
    description: 'Approval status',
  })
  approvalStatus: ApprovalStatus;

  @ApiProperty({
    description: 'Course version',
    example: 1,
  })
  version: number;

  @ApiPropertyOptional({
    description: 'Effective date',
  })
  effectiveDate?: string;

  @ApiPropertyOptional({
    description: 'Expiration date',
  })
  expirationDate?: string;

  @ApiPropertyOptional({
    description: 'Learning outcomes',
  })
  learningOutcomes?: any[];

  @ApiPropertyOptional({
    description: 'Assessment methods',
  })
  assessmentMethods?: any[];

  @ApiPropertyOptional({
    description: 'Textbooks',
  })
  textbooks?: any[];

  @ApiPropertyOptional({
    description: 'Course fees',
  })
  fees?: any[];

  @ApiProperty({
    description: 'Active status',
    example: true,
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Archived status',
    example: false,
  })
  isArchived: boolean;

  @ApiProperty({
    description: 'Creation date',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Last update date',
  })
  updatedAt: string;

  @ApiPropertyOptional({
    description: 'Department information',
  })
  department?: any;

  @ApiPropertyOptional({
    description: 'Prerequisites',
  })
  prerequisites?: any[];

  @ApiPropertyOptional({
    description: 'Corequisites',
  })
  corequisites?: any[];
}

export class CourseListResponseDto {
  @ApiProperty({
    description: 'List of courses',
    type: [CourseResponseDto],
  })
  data: CourseResponseDto[];

  @ApiProperty({
    description: 'Total number of courses',
    example: 150,
  })
  total: number;

  @ApiProperty({
    description: 'Current page',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Items per page',
    example: 20,
  })
  limit: number;

  @ApiProperty({
    description: 'Total pages',
    example: 8,
  })
  totalPages: number;
}

// Course Approval DTOs
export class CourseApprovalDto {
  @ApiProperty({
    enum: ApprovalStatus,
    description: 'Approval decision',
  })
  @IsEnum(ApprovalStatus)
  status: ApprovalStatus;

  @ApiPropertyOptional({
    description: 'Approval comments',
    maxLength: 1000,
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comments?: string;
}

export class CourseBulkActionDto {
  @ApiProperty({
    description: 'Course IDs to perform action on',
    example: ['course-1', 'course-2'],
  })
  @IsArray()
  @IsString({ each: true })
  courseIds: string[];

  @ApiProperty({
    description: 'Action to perform',
    enum: ['archive', 'activate', 'deactivate', 'delete'],
  })
  @IsString()
  action: 'archive' | 'activate' | 'deactivate' | 'delete';

  @ApiPropertyOptional({
    description: 'Action reason',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  reason?: string;
}

export class CourseWithRelationsDto extends CourseResponseDto {
  @ApiPropertyOptional({
    description: 'Course prerequisites',
    type: [PrerequisiteDto],
  })
  prerequisites?: PrerequisiteDto[];

  @ApiPropertyOptional({
    description: 'Course corequisites',
    type: [CorequisiteDto],
  })
  corequisites?: CorequisiteDto[];

  @ApiPropertyOptional({
    description: 'Course sections',
  })
  sections?: any[];

  @ApiPropertyOptional({
    description: 'Department information',
  })
  department?: any;
}