import {
  IsString,
  IsOptional,
  IsNumber,
  IsDate,
  IsArray,
  IsEnum,
  IsBoolean,
  IsObject,
  ValidateNested,
  Min,
  Max,
  Length,
  IsEmail,
  IsUUID,
  ArrayMinSize,
  ArrayMaxSize,
  IsNotEmpty,
  IsDateString,
  Matches,
  IsPositive,
  IsInt,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  ReviewCycleStatus,
  ReviewType,
  ReviewStatus,
  GoalType,
  GoalStatus,
  FeedbackType,
  RatingScale,
  GoalPriority,
  SkillLevel,
} from '../services/performance-review.service';

// Additional enums for DTOs
export enum CompetencyLevel {
  NOVICE = 'novice',
  DEVELOPING = 'developing',
  PROFICIENT = 'proficient',
  ADVANCED = 'advanced',
  EXPERT = 'expert'
}

export enum DevelopmentPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum ReviewerType {
  MANAGER = 'manager',
  PEER = 'peer',
  DIRECT_REPORT = 'direct_report',
  SKIP_LEVEL = 'skip_level',
  CUSTOMER = 'customer',
  SELF = 'self'
}

export enum PerformanceMetricType {
  RATING = 'rating',
  GOAL_COMPLETION = 'goal_completion',
  COMPETENCY = 'competency',
  FEEDBACK_SCORE = 'feedback_score',
  DEVELOPMENT_PROGRESS = 'development_progress'
}

// Base DTOs for common data structures
export class AddressDto {
  @ApiProperty({ description: 'Street address', example: '123 Main St' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 255)
  street: string;

  @ApiProperty({ description: 'City', example: 'New York' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  city: string;

  @ApiProperty({ description: 'State/Province', example: 'NY' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 50)
  state: string;

  @ApiProperty({ description: 'Postal code', example: '10001' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^[0-9]{5}(-[0-9]{4})?$/, { message: 'Invalid postal code format' })
  postalCode: string;

  @ApiProperty({ description: 'Country', example: 'USA' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  country: string;
}

export class ContactInfoDto {
  @ApiProperty({ description: 'Primary phone number', example: '+1-555-0123' })
  @IsString()
  @IsOptional()
  @Matches(/^\+?[1-9]\d{1,14}$/, { message: 'Invalid phone number format' })
  phone?: string;

  @ApiProperty({ description: 'Email address', example: 'user@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'Address information', type: AddressDto })
  @ValidateNested()
  @Type(() => AddressDto)
  @IsOptional()
  address?: AddressDto;
}

// Review Cycle DTOs
export class CreateReviewCycleDto {
  @ApiProperty({ description: 'Review cycle name', example: 'Q4 2024 Performance Review' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: 'Review cycle description', example: 'Annual performance review for Q4 2024' })
  @IsString()
  @IsOptional()
  @Length(0, 1000)
  description?: string;

  @ApiProperty({ description: 'Review type', enum: ReviewType, example: ReviewType.ANNUAL })
  @IsEnum(ReviewType)
  type: ReviewType;

  @ApiProperty({ description: 'Cycle start date', example: '2024-01-01' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate: Date;

  @ApiProperty({ description: 'Cycle end date', example: '2024-12-31' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate: Date;

  @ApiProperty({ description: 'Review due date', example: '2025-01-15' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  dueDate: Date;

  @ApiProperty({ description: 'Self-assessment due date', example: '2025-01-01' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  selfAssessmentDueDate?: Date;

  @ApiProperty({ description: 'Manager review due date', example: '2025-01-08' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  managerReviewDueDate?: Date;

  @ApiProperty({ description: 'Employee IDs to include in cycle', type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  employeeIds: string[];

  @ApiProperty({ description: 'Template configuration', type: 'object' })
  @IsObject()
  @IsOptional()
  templateConfig?: Record<string, any>;
}

export class UpdateReviewCycleDto extends PartialType(CreateReviewCycleDto) {}

export class ReviewCycleQueryDto {
  @ApiProperty({ description: 'Filter by status', enum: ReviewCycleStatus, required: false })
  @IsEnum(ReviewCycleStatus)
  @IsOptional()
  status?: ReviewCycleStatus;

  @ApiProperty({ description: 'Filter by type', enum: ReviewType, required: false })
  @IsEnum(ReviewType)
  @IsOptional()
  type?: ReviewType;

  @ApiProperty({ description: 'Filter by start date (from)', example: '2024-01-01', required: false })
  @IsDateString()
  @IsOptional()
  startDateFrom?: string;

  @ApiProperty({ description: 'Filter by start date (to)', example: '2024-12-31', required: false })
  @IsDateString()
  @IsOptional()
  startDateTo?: string;

  @ApiProperty({ description: 'Search by name', example: 'Q4 2024', required: false })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  search?: string;

  @ApiProperty({ description: 'Page number', example: 1, required: false })
  @IsInt()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({ description: 'Items per page', example: 20, required: false })
  @IsInt()
  @IsPositive()
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}

// Performance Review DTOs
export class CreatePerformanceReviewDto {
  @ApiProperty({ description: 'Employee ID', example: 'uuid-string' })
  @IsUUID('4')
  employeeId: string;

  @ApiProperty({ description: 'Review cycle ID', example: 'uuid-string' })
  @IsUUID('4')
  cycleId: string;

  @ApiProperty({ description: 'Reviewer ID (manager)', example: 'uuid-string' })
  @IsUUID('4')
  reviewerId: string;

  @ApiProperty({ description: 'Review type', enum: ReviewType, example: ReviewType.ANNUAL })
  @IsEnum(ReviewType)
  type: ReviewType;

  @ApiProperty({ description: 'Review period start date', example: '2024-01-01' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  periodStart: Date;

  @ApiProperty({ description: 'Review period end date', example: '2024-12-31' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  periodEnd: Date;

  @ApiProperty({ description: 'Review due date', example: '2025-01-15' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  dueDate: Date;

  @ApiProperty({ description: 'Goals for the review period', type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  @IsOptional()
  goalIds?: string[];

  @ApiProperty({ description: 'Additional notes', example: 'Special focus on leadership development' })
  @IsString()
  @IsOptional()
  @Length(0, 2000)
  notes?: string;
}

export class UpdatePerformanceReviewDto extends PartialType(CreatePerformanceReviewDto) {
  @ApiProperty({ description: 'Overall rating (1-5)', example: 4, required: false })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  overallRating?: number;

  @ApiProperty({ description: 'Manager comments', example: 'Excellent performance this year' })
  @IsString()
  @IsOptional()
  @Length(0, 5000)
  managerComments?: string;

  @ApiProperty({ description: 'Employee self-assessment', example: 'I feel I have grown significantly' })
  @IsString()
  @IsOptional()
  @Length(0, 5000)
  selfAssessment?: string;

  @ApiProperty({ description: 'Development areas', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  developmentAreas?: string[];

  @ApiProperty({ description: 'Strengths', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  strengths?: string[];

  @ApiProperty({ description: 'Review status', enum: ReviewStatus })
  @IsEnum(ReviewStatus)
  @IsOptional()
  status?: ReviewStatus;
}

export class PerformanceReviewQueryDto {
  @ApiProperty({ description: 'Filter by employee ID', required: false })
  @IsUUID('4')
  @IsOptional()
  employeeId?: string;

  @ApiProperty({ description: 'Filter by reviewer ID', required: false })
  @IsUUID('4')
  @IsOptional()
  reviewerId?: string;

  @ApiProperty({ description: 'Filter by cycle ID', required: false })
  @IsUUID('4')
  @IsOptional()
  cycleId?: string;

  @ApiProperty({ description: 'Filter by status', enum: ReviewStatus, required: false })
  @IsEnum(ReviewStatus)
  @IsOptional()
  status?: ReviewStatus;

  @ApiProperty({ description: 'Filter by type', enum: ReviewType, required: false })
  @IsEnum(ReviewType)
  @IsOptional()
  type?: ReviewType;

  @ApiProperty({ description: 'Filter by period start (from)', example: '2024-01-01', required: false })
  @IsDateString()
  @IsOptional()
  periodStartFrom?: string;

  @ApiProperty({ description: 'Filter by period start (to)', example: '2024-12-31', required: false })
  @IsDateString()
  @IsOptional()
  periodStartTo?: string;

  @ApiProperty({ description: 'Include completed reviews only', required: false })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  completedOnly?: boolean;

  @ApiProperty({ description: 'Include overdue reviews only', required: false })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  overdueOnly?: boolean;

  @ApiProperty({ description: 'Page number', example: 1, required: false })
  @IsInt()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({ description: 'Items per page', example: 20, required: false })
  @IsInt()
  @IsPositive()
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}

// Goal Management DTOs
export class CreateGoalDto {
  @ApiProperty({ description: 'Goal title', example: 'Increase team productivity by 20%' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  title: string;

  @ApiProperty({ description: 'Goal description', example: 'Implement new processes to improve team efficiency' })
  @IsString()
  @IsOptional()
  @Length(0, 2000)
  description?: string;

  @ApiProperty({ description: 'Employee ID', example: 'uuid-string' })
  @IsUUID('4')
  employeeId: string;

  @ApiProperty({ description: 'Goal type', enum: GoalType, example: GoalType.PERFORMANCE })
  @IsEnum(GoalType)
  type: GoalType;

  @ApiProperty({ description: 'Goal category', example: 'Leadership' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  category: string;

  @ApiProperty({ description: 'Target value (if quantifiable)', example: 20 })
  @IsNumber()
  @IsOptional()
  @Min(0)
  targetValue?: number;

  @ApiProperty({ description: 'Target unit (e.g., %, points, hours)', example: '%' })
  @IsString()
  @IsOptional()
  @Length(1, 20)
  targetUnit?: string;

  @ApiProperty({ description: 'Goal start date', example: '2024-01-01' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate: Date;

  @ApiProperty({ description: 'Goal due date', example: '2024-12-31' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  dueDate: Date;

  @ApiProperty({ description: 'Weight/importance (1-10)', example: 8 })
  @IsNumber()
  @Min(1)
  @Max(10)
  @IsOptional()
  weight?: number = 5;

  @ApiProperty({ description: 'Key results (for OKRs)', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  keyResults?: string[];

  @ApiProperty({ description: 'Success criteria', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  successCriteria?: string[];

  @ApiProperty({ description: 'Related performance review ID', required: false })
  @IsUUID('4')
  @IsOptional()
  reviewId?: string;
}

export class UpdateGoalDto extends PartialType(CreateGoalDto) {
  @ApiProperty({ description: 'Current progress (0-100)', example: 75, required: false })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  progress?: number;

  @ApiProperty({ description: 'Current value achieved', example: 15, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  currentValue?: number;

  @ApiProperty({ description: 'Goal status', enum: GoalStatus, required: false })
  @IsEnum(GoalStatus)
  @IsOptional()
  status?: GoalStatus;

  @ApiProperty({ description: 'Progress notes', example: 'Made significant improvements in Q3' })
  @IsString()
  @IsOptional()
  @Length(0, 2000)
  progressNotes?: string;

  @ApiProperty({ description: 'Completion date', example: '2024-11-15', required: false })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  @IsOptional()
  completionDate?: Date;

  @ApiProperty({ description: 'Final rating (1-5)', example: 4, required: false })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  finalRating?: number;
}

export class GoalQueryDto {
  @ApiProperty({ description: 'Filter by employee ID', required: false })
  @IsUUID('4')
  @IsOptional()
  employeeId?: string;

  @ApiProperty({ description: 'Filter by review ID', required: false })
  @IsUUID('4')
  @IsOptional()
  reviewId?: string;

  @ApiProperty({ description: 'Filter by type', enum: GoalType, required: false })
  @IsEnum(GoalType)
  @IsOptional()
  type?: GoalType;

  @ApiProperty({ description: 'Filter by status', enum: GoalStatus, required: false })
  @IsEnum(GoalStatus)
  @IsOptional()
  status?: GoalStatus;

  @ApiProperty({ description: 'Filter by category', example: 'Leadership', required: false })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  category?: string;

  @ApiProperty({ description: 'Filter by due date (from)', example: '2024-01-01', required: false })
  @IsDateString()
  @IsOptional()
  dueDateFrom?: string;

  @ApiProperty({ description: 'Filter by due date (to)', example: '2024-12-31', required: false })
  @IsDateString()
  @IsOptional()
  dueDateTo?: string;

  @ApiProperty({ description: 'Include overdue goals only', required: false })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  overdueOnly?: boolean;

  @ApiProperty({ description: 'Search by title', example: 'productivity', required: false })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  search?: string;

  @ApiProperty({ description: 'Page number', example: 1, required: false })
  @IsInt()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({ description: 'Items per page', example: 20, required: false })
  @IsInt()
  @IsPositive()
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}

// Feedback Management DTOs
export class CreateFeedbackDto {
  @ApiProperty({ description: 'Performance review ID', example: 'uuid-string' })
  @IsUUID('4')
  reviewId: string;

  @ApiProperty({ description: 'Feedback giver ID', example: 'uuid-string' })
  @IsUUID('4')
  giverId: string;

  @ApiProperty({ description: 'Feedback type', enum: FeedbackType, example: FeedbackType.CONSTRUCTIVE })
  @IsEnum(FeedbackType)
  type: FeedbackType;

  @ApiProperty({ description: 'Feedback content', example: 'Great collaboration and communication skills' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 5000)
  content: string;

  @ApiProperty({ description: 'Rating (1-5)', example: 4 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  rating?: number;

  @ApiProperty({ description: 'Competency ratings', type: 'object' })
  @IsObject()
  @IsOptional()
  competencyRatings?: Record<string, number>;

  @ApiProperty({ description: 'Strengths noted', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  strengths?: string[];

  @ApiProperty({ description: 'Areas for improvement', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  improvementAreas?: string[];

  @ApiProperty({ description: 'Anonymous feedback flag', example: false })
  @IsBoolean()
  @IsOptional()
  isAnonymous?: boolean = false;
}

export class UpdateFeedbackDto extends PartialType(CreateFeedbackDto) {
  @ApiProperty({ description: 'Visibility to employee', required: false })
  @IsBoolean()
  @IsOptional()
  visibleToEmployee?: boolean;

  @ApiProperty({ description: 'Manager comments on feedback', required: false })
  @IsString()
  @IsOptional()
  @Length(0, 2000)
  managerComments?: string;
}

export class FeedbackQueryDto {
  @ApiProperty({ description: 'Filter by review ID', required: false })
  @IsUUID('4')
  @IsOptional()
  reviewId?: string;

  @ApiProperty({ description: 'Filter by giver ID', required: false })
  @IsUUID('4')
  @IsOptional()
  giverId?: string;

  @ApiProperty({ description: 'Filter by employee ID (review subject)', required: false })
  @IsUUID('4')
  @IsOptional()
  employeeId?: string;

  @ApiProperty({ description: 'Filter by type', enum: FeedbackType, required: false })
  @IsEnum(FeedbackType)
  @IsOptional()
  type?: FeedbackType;

  @ApiProperty({ description: 'Include anonymous feedback', required: false })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  includeAnonymous?: boolean;

  @ApiProperty({ description: 'Filter by date (from)', example: '2024-01-01', required: false })
  @IsDateString()
  @IsOptional()
  dateFrom?: string;

  @ApiProperty({ description: 'Filter by date (to)', example: '2024-12-31', required: false })
  @IsDateString()
  @IsOptional()
  dateTo?: string;

  @ApiProperty({ description: 'Page number', example: 1, required: false })
  @IsInt()
  @IsPositive()
  @IsOptional()
  @Type(() => Number)
  page?: number = 1;

  @ApiProperty({ description: 'Items per page', example: 20, required: false })
  @IsInt()
  @IsPositive()
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number = 20;
}

// Competency Assessment DTOs
export class CompetencyRatingDto {
  @ApiProperty({ description: 'Competency name', example: 'Leadership' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  competency: string;

  @ApiProperty({ description: 'Rating level', enum: CompetencyLevel, example: CompetencyLevel.PROFICIENT })
  @IsEnum(CompetencyLevel)
  level: CompetencyLevel;

  @ApiProperty({ description: 'Numeric rating (1-5)', example: 4 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty({ description: 'Evidence/examples', example: 'Led successful project team of 8 members' })
  @IsString()
  @IsOptional()
  @Length(0, 1000)
  evidence?: string;

  @ApiProperty({ description: 'Development notes', example: 'Continue building skills in strategic planning' })
  @IsString()
  @IsOptional()
  @Length(0, 1000)
  developmentNotes?: string;
}

export class CreateCompetencyAssessmentDto {
  @ApiProperty({ description: 'Performance review ID', example: 'uuid-string' })
  @IsUUID('4')
  reviewId: string;

  @ApiProperty({ description: 'Assessor ID', example: 'uuid-string' })
  @IsUUID('4')
  assessorId: string;

  @ApiProperty({ description: 'Assessment type', example: 'Self-Assessment' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  assessmentType: string;

  @ApiProperty({ description: 'Competency ratings', type: [CompetencyRatingDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CompetencyRatingDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  competencies: CompetencyRatingDto[];

  @ApiProperty({ description: 'Overall competency score', example: 4.2 })
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  overallScore?: number;

  @ApiProperty({ description: 'Assessment notes', example: 'Strong technical skills, developing leadership' })
  @IsString()
  @IsOptional()
  @Length(0, 2000)
  notes?: string;
}

export class UpdateCompetencyAssessmentDto extends PartialType(CreateCompetencyAssessmentDto) {}

// Development Planning DTOs
export class DevelopmentActionDto {
  @ApiProperty({ description: 'Action description', example: 'Complete leadership training course' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 500)
  action: string;

  @ApiProperty({ description: 'Target completion date', example: '2024-06-30' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  targetDate: Date;

  @ApiProperty({ description: 'Priority level', enum: DevelopmentPriority, example: DevelopmentPriority.HIGH })
  @IsEnum(DevelopmentPriority)
  priority: DevelopmentPriority;

  @ApiProperty({ description: 'Resources needed', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  resources?: string[];

  @ApiProperty({ description: 'Success metrics', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  @IsOptional()
  successMetrics?: string[];

  @ApiProperty({ description: 'Assigned mentor/coach ID', required: false })
  @IsUUID('4')
  @IsOptional()
  mentorId?: string;
}

export class CreateDevelopmentPlanDto {
  @ApiProperty({ description: 'Performance review ID', example: 'uuid-string' })
  @IsUUID('4')
  reviewId: string;

  @ApiProperty({ description: 'Employee ID', example: 'uuid-string' })
  @IsUUID('4')
  employeeId: string;

  @ApiProperty({ description: 'Plan title', example: 'Leadership Development Plan 2024' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  title: string;

  @ApiProperty({ description: 'Development objectives', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  objectives: string[];

  @ApiProperty({ description: 'Strengths to leverage', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  strengths?: string[];

  @ApiProperty({ description: 'Areas for development', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  developmentAreas: string[];

  @ApiProperty({ description: 'Development actions', type: [DevelopmentActionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DevelopmentActionDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  actions: DevelopmentActionDto[];

  @ApiProperty({ description: 'Plan duration (months)', example: 12 })
  @IsNumber()
  @Min(1)
  @Max(36)
  durationMonths: number;

  @ApiProperty({ description: 'Review frequency (months)', example: 3 })
  @IsNumber()
  @Min(1)
  @Max(12)
  reviewFrequency: number;

  @ApiProperty({ description: 'Budget allocated', example: 2500 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  budget?: number;
}

export class UpdateDevelopmentPlanDto extends PartialType(CreateDevelopmentPlanDto) {
  @ApiProperty({ description: 'Overall progress (0-100)', example: 65, required: false })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  progress?: number;

  @ApiProperty({ description: 'Progress notes', required: false })
  @IsString()
  @IsOptional()
  @Length(0, 2000)
  progressNotes?: string;

  @ApiProperty({ description: 'Completion status', required: false })
  @IsBoolean()
  @IsOptional()
  isCompleted?: boolean;
}

// Analytics and Reporting DTOs
export class PerformanceAnalyticsQueryDto {
  @ApiProperty({ description: 'Department ID filter', required: false })
  @IsUUID('4')
  @IsOptional()
  departmentId?: string;

  @ApiProperty({ description: 'Manager ID filter', required: false })
  @IsUUID('4')
  @IsOptional()
  managerId?: string;

  @ApiProperty({ description: 'Employee level filter', example: 'Senior', required: false })
  @IsString()
  @IsOptional()
  @Length(1, 100)
  level?: string;

  @ApiProperty({ description: 'Date range start', example: '2024-01-01', required: false })
  @IsDateString()
  @IsOptional()
  dateFrom?: string;

  @ApiProperty({ description: 'Date range end', example: '2024-12-31', required: false })
  @IsDateString()
  @IsOptional()
  dateTo?: string;

  @ApiProperty({ description: 'Review cycle ID filter', required: false })
  @IsUUID('4')
  @IsOptional()
  cycleId?: string;

  @ApiProperty({ description: 'Metric type filter', enum: PerformanceMetricType, required: false })
  @IsEnum(PerformanceMetricType)
  @IsOptional()
  metricType?: PerformanceMetricType;

  @ApiProperty({ description: 'Include calibration data', required: false })
  @IsBoolean()
  @IsOptional()
  @Type(() => Boolean)
  includeCalibration?: boolean;
}

export class PerformanceReportConfigDto {
  @ApiProperty({ description: 'Report title', example: 'Q4 2024 Performance Summary' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  title: string;

  @ApiProperty({ description: 'Report description', example: 'Comprehensive performance analysis for Q4' })
  @IsString()
  @IsOptional()
  @Length(0, 1000)
  description?: string;

  @ApiProperty({ description: 'Include employee details', example: true })
  @IsBoolean()
  includeEmployeeDetails: boolean;

  @ApiProperty({ description: 'Include goal analysis', example: true })
  @IsBoolean()
  includeGoalAnalysis: boolean;

  @ApiProperty({ description: 'Include competency data', example: true })
  @IsBoolean()
  includeCompetencyData: boolean;

  @ApiProperty({ description: 'Include feedback summary', example: false })
  @IsBoolean()
  includeFeedbackSummary: boolean;

  @ApiProperty({ description: 'Include development plans', example: true })
  @IsBoolean()
  includeDevelopmentPlans: boolean;

  @ApiProperty({ description: 'Report format', example: 'PDF' })
  @IsString()
  @IsEnum(['PDF', 'Excel', 'CSV'])
  format: string;

  @ApiProperty({ description: 'Group by department', example: true })
  @IsBoolean()
  @IsOptional()
  groupByDepartment?: boolean;

  @ApiProperty({ description: 'Group by manager', example: false })
  @IsBoolean()
  @IsOptional()
  groupByManager?: boolean;

  @ApiProperty({ description: 'Custom filters', type: 'object' })
  @IsObject()
  @IsOptional()
  customFilters?: Record<string, any>;
}

// Bulk Operations DTOs
export class BulkReviewAssignmentDto {
  @ApiProperty({ description: 'Review cycle ID', example: 'uuid-string' })
  @IsUUID('4')
  cycleId: string;

  @ApiProperty({ description: 'Employee-reviewer assignments', type: 'object' })
  @IsObject()
  assignments: Record<string, string>; // employeeId -> reviewerId

  @ApiProperty({ description: 'Assignment notes', example: 'Q4 2024 review assignments' })
  @IsString()
  @IsOptional()
  @Length(0, 500)
  notes?: string;

  @ApiProperty({ description: 'Send notification emails', example: true })
  @IsBoolean()
  @IsOptional()
  sendNotifications?: boolean = true;
}

export class BulkGoalImportDto {
  @ApiProperty({ description: 'Employee ID', example: 'uuid-string' })
  @IsUUID('4')
  employeeId: string;

  @ApiProperty({ description: 'Goals to import', type: [CreateGoalDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateGoalDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  goals: CreateGoalDto[];

  @ApiProperty({ description: 'Replace existing goals', example: false })
  @IsBoolean()
  @IsOptional()
  replaceExisting?: boolean = false;
}

// Calibration DTOs
export class CalibrationSessionDto {
  @ApiProperty({ description: 'Session name', example: 'Q4 2024 Calibration - Engineering' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: 'Review cycle ID', example: 'uuid-string' })
  @IsUUID('4')
  cycleId: string;

  @ApiProperty({ description: 'Participant manager IDs', type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  @ArrayMinSize(2)
  @ArrayMaxSize(20)
  participantIds: string[];

  @ApiProperty({ description: 'Facilitator ID', example: 'uuid-string' })
  @IsUUID('4')
  facilitatorId: string;

  @ApiProperty({ description: 'Department/team focus', example: 'Engineering' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  focus: string;

  @ApiProperty({ description: 'Session date', example: '2025-01-20' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  sessionDate: Date;

  @ApiProperty({ description: 'Rating distribution targets', type: 'object' })
  @IsObject()
  @IsOptional()
  distributionTargets?: Record<string, number>;
}

// Validation DTOs for complex operations
export class ReviewSubmissionDto {
  @ApiProperty({ description: 'Review ID', example: 'uuid-string' })
  @IsUUID('4')
  reviewId: string;

  @ApiProperty({ description: 'Final submission confirmation', example: true })
  @IsBoolean()
  finalSubmission: boolean;

  @ApiProperty({ description: 'Submission notes', example: 'Review completed and finalized' })
  @IsString()
  @IsOptional()
  @Length(0, 1000)
  submissionNotes?: string;

  @ApiProperty({ description: 'Notify employee of completion', example: true })
  @IsBoolean()
  @IsOptional()
  notifyEmployee?: boolean = true;
}

export class ReviewApprovalDto {
  @ApiProperty({ description: 'Review ID', example: 'uuid-string' })
  @IsUUID('4')
  reviewId: string;

  @ApiProperty({ description: 'Approval status', example: true })
  @IsBoolean()
  approved: boolean;

  @ApiProperty({ description: 'Approver comments', example: 'Review approved with minor adjustments' })
  @IsString()
  @IsOptional()
  @Length(0, 2000)
  approverComments?: string;

  @ApiProperty({ description: 'Request changes details', type: [String] })
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  @IsOptional()
  requestedChanges?: string[];
}

// Response DTOs for complex return types
export class PerformanceMetricsDto {
  @ApiProperty({ description: 'Average overall rating', example: 4.2 })
  averageRating: number;

  @ApiProperty({ description: 'Rating distribution', type: 'object' })
  ratingDistribution: Record<string, number>;

  @ApiProperty({ description: 'Goal completion rate', example: 85.5 })
  goalCompletionRate: number;

  @ApiProperty({ description: 'Review completion rate', example: 92.3 })
  reviewCompletionRate: number;

  @ApiProperty({ description: 'Top performing areas', type: [String] })
  topPerformingAreas: string[];

  @ApiProperty({ description: 'Development focus areas', type: [String] })
  developmentFocusAreas: string[];

  @ApiProperty({ description: 'Engagement score', example: 4.1 })
  engagementScore: number;

  @ApiProperty({ description: 'Competency scores by area', type: 'object' })
  competencyScores: Record<string, number>;
}

export class PerformanceTrendsDto {
  @ApiProperty({ description: 'Rating trends over time', type: 'object' })
  ratingTrends: Record<string, number[]>;

  @ApiProperty({ description: 'Goal achievement trends', type: 'object' })
  goalTrends: Record<string, number[]>;

  @ApiProperty({ description: 'Development plan completion trends', type: 'object' })
  developmentTrends: Record<string, number[]>;

  @ApiProperty({ description: 'Competency growth trends', type: 'object' })
  competencyTrends: Record<string, Record<string, number[]>>;

  @ApiProperty({ description: 'Feedback volume trends', type: 'object' })
  feedbackTrends: Record<string, number[]>;
}