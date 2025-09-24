import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  IsString, 
  IsNumber, 
  IsArray, 
  IsBoolean, 
  IsOptional, 
  IsEnum, 
  ValidateNested, 
  Min, 
  Max, 
  IsNotEmpty,
  ArrayMinSize,
  IsUUID,
  IsDateString,
  IsObject
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Enums
export enum RubricType {
  HOLISTIC = 'HOLISTIC',
  ANALYTIC = 'ANALYTIC',
  SINGLE_POINT = 'SINGLE_POINT',
  DEVELOPMENTAL = 'DEVELOPMENTAL'
}

export enum AssessmentType {
  ESSAY = 'ESSAY',
  PRESENTATION = 'PRESENTATION',
  PROJECT = 'PROJECT',
  LAB_REPORT = 'LAB_REPORT',
  DISCUSSION = 'DISCUSSION',
  QUIZ = 'QUIZ',
  EXAM = 'EXAM',
  ASSIGNMENT = 'ASSIGNMENT',
  GENERAL = 'GENERAL',
  CUSTOM = 'CUSTOM'
}

export enum ExportFormat {
  JSON = 'JSON',
  CSV = 'CSV',
  PDF = 'PDF',
  EXCEL = 'EXCEL'
}

// Level DTO
export class CreateRubricLevelDto {
  @ApiProperty({ description: 'Level name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Level description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Points for this level', minimum: 0 })
  @IsNumber()
  @Min(0)
  points: number;

  @ApiProperty({ description: 'Display order', minimum: 1 })
  @IsNumber()
  @Min(1)
  order: number;

  @ApiProperty({ description: 'Quality indicators', type: [String] })
  @IsArray()
  @IsString({ each: true })
  qualityIndicators: string[];

  @ApiPropertyOptional({ description: 'Level color code' })
  @IsOptional()
  @IsString()
  color?: string;
}

export class UpdateRubricLevelDto extends CreateRubricLevelDto {
  @ApiPropertyOptional({ description: 'Level ID' })
  @IsOptional()
  @IsString()
  id?: string;
}

// Criterion DTO
export class CreateRubricCriterionDto {
  @ApiProperty({ description: 'Criterion name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Criterion description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Weight percentage', minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  weight: number;

  @ApiProperty({ description: 'Maximum points', minimum: 0 })
  @IsNumber()
  @Min(0)
  maxPoints: number;

  @ApiProperty({ description: 'Display order', minimum: 1 })
  @IsNumber()
  @Min(1)
  order: number;

  @ApiProperty({ description: 'Performance levels', type: [CreateRubricLevelDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateRubricLevelDto)
  levels: CreateRubricLevelDto[];

  @ApiProperty({ description: 'Whether this criterion is required' })
  @IsBoolean()
  isRequired: boolean;

  @ApiProperty({ description: 'Tags for categorization', type: [String] })
  @IsArray()
  @IsString({ each: true })
  tags: string[];
}

export class UpdateRubricCriterionDto extends CreateRubricCriterionDto {
  @ApiPropertyOptional({ description: 'Criterion ID' })
  @IsOptional()
  @IsString()
  id?: string;

  @ApiProperty({ description: 'Performance levels', type: [UpdateRubricLevelDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UpdateRubricLevelDto)
  levels: UpdateRubricLevelDto[];
}

// Create Rubric DTO
export class CreateRubricDto {
  @ApiProperty({ description: 'Rubric title' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: 'Rubric description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Rubric type', enum: RubricType })
  @IsEnum(RubricType)
  type: RubricType;

  @ApiProperty({ description: 'Subject area' })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiProperty({ description: 'Assessment type', enum: AssessmentType })
  @IsEnum(AssessmentType)
  assessmentType: AssessmentType;

  @ApiPropertyOptional({ description: 'Passing score threshold' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  passingScore?: number;

  @ApiProperty({ description: 'Rubric criteria', type: [CreateRubricCriterionDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateRubricCriterionDto)
  criteria: CreateRubricCriterionDto[];

  @ApiProperty({ description: 'Whether rubric is publicly visible' })
  @IsBoolean()
  isPublic: boolean;

  @ApiProperty({ description: 'Whether rubric is a template' })
  @IsBoolean()
  isTemplate: boolean;

  @ApiProperty({ description: 'Tags for categorization', type: [String] })
  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @ApiPropertyOptional({ description: 'Additional metadata' })
  @IsOptional()
  @IsObject()
  metadata?: any;
}

// Update Rubric DTO
export class UpdateRubricDto {
  @ApiPropertyOptional({ description: 'Rubric title' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @ApiPropertyOptional({ description: 'Rubric description' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  description?: string;

  @ApiPropertyOptional({ description: 'Rubric type', enum: RubricType })
  @IsOptional()
  @IsEnum(RubricType)
  type?: RubricType;

  @ApiPropertyOptional({ description: 'Subject area' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  subject?: string;

  @ApiPropertyOptional({ description: 'Assessment type', enum: AssessmentType })
  @IsOptional()
  @IsEnum(AssessmentType)
  assessmentType?: AssessmentType;

  @ApiPropertyOptional({ description: 'Passing score threshold' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  passingScore?: number;

  @ApiPropertyOptional({ description: 'Rubric criteria', type: [UpdateRubricCriterionDto] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UpdateRubricCriterionDto)
  criteria?: UpdateRubricCriterionDto[];

  @ApiPropertyOptional({ description: 'Whether rubric is publicly visible' })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({ description: 'Whether rubric is a template' })
  @IsOptional()
  @IsBoolean()
  isTemplate?: boolean;

  @ApiPropertyOptional({ description: 'Tags for categorization', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Additional metadata' })
  @IsOptional()
  @IsObject()
  metadata?: any;
}

// Rubric Score DTO
export class RubricScoreDto {
  @ApiProperty({ description: 'Criterion ID' })
  @IsString()
  @IsNotEmpty()
  criterionId: string;

  @ApiProperty({ description: 'Level ID' })
  @IsString()
  @IsNotEmpty()
  levelId: string;

  @ApiProperty({ description: 'Points awarded', minimum: 0 })
  @IsNumber()
  @Min(0)
  points: number;

  @ApiProperty({ description: 'Feedback for this criterion' })
  @IsString()
  feedback: string;

  @ApiProperty({ description: 'Whether this criterion is excused' })
  @IsBoolean()
  isExcused: boolean;

  @ApiPropertyOptional({ description: 'Reason for adjustment' })
  @IsOptional()
  @IsString()
  adjustmentReason?: string;
}

// Assessment DTO
export class CreateRubricAssessmentDto {
  @ApiProperty({ description: 'Rubric ID' })
  @IsString()
  @IsNotEmpty()
  rubricId: string;

  @ApiProperty({ description: 'Student ID' })
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @ApiPropertyOptional({ description: 'Submission ID' })
  @IsOptional()
  @IsString()
  submissionId?: string;

  @ApiProperty({ description: 'Rubric scores', type: [RubricScoreDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RubricScoreDto)
  scores: RubricScoreDto[];

  @ApiPropertyOptional({ description: 'Overall feedback' })
  @IsOptional()
  @IsString()
  feedback?: string;

  @ApiPropertyOptional({ description: 'Time spent on assessment (minutes)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  timeSpent?: number;
}

// Bulk Assessment DTO
export class BulkRubricAssessmentDto {
  @ApiProperty({ description: 'Rubric ID' })
  @IsString()
  @IsNotEmpty()
  rubricId: string;

  @ApiProperty({ description: 'Assessment data for multiple students' })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => StudentAssessmentData)
  assessments: StudentAssessmentData[];
}

export class StudentAssessmentData {
  @ApiProperty({ description: 'Student ID' })
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @ApiPropertyOptional({ description: 'Submission ID' })
  @IsOptional()
  @IsString()
  submissionId?: string;

  @ApiProperty({ description: 'Rubric scores', type: [RubricScoreDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RubricScoreDto)
  scores: RubricScoreDto[];

  @ApiPropertyOptional({ description: 'Overall feedback' })
  @IsOptional()
  @IsString()
  feedback?: string;
}

// Search and Filter DTOs
export class RubricSearchDto {
  @ApiPropertyOptional({ description: 'Search query' })
  @IsOptional()
  @IsString()
  query?: string;

  @ApiPropertyOptional({ description: 'Rubric type filter', enum: RubricType })
  @IsOptional()
  @IsEnum(RubricType)
  type?: RubricType;

  @ApiPropertyOptional({ description: 'Subject filter' })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiPropertyOptional({ description: 'Assessment type filter', enum: AssessmentType })
  @IsOptional()
  @IsEnum(AssessmentType)
  assessmentType?: AssessmentType;

  @ApiPropertyOptional({ description: 'Tags filter', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiPropertyOptional({ description: 'Public rubrics only' })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({ description: 'Templates only' })
  @IsOptional()
  @IsBoolean()
  isTemplate?: boolean;

  @ApiPropertyOptional({ description: 'Created by specific user' })
  @IsOptional()
  @IsString()
  createdBy?: string;

  @ApiPropertyOptional({ description: 'Page number', minimum: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Items per page', minimum: 1, maximum: 100, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

// Template Generation DTO
export class GenerateRubricTemplateDto {
  @ApiProperty({ description: 'Template type', enum: AssessmentType })
  @IsEnum(AssessmentType)
  type: AssessmentType;

  @ApiPropertyOptional({ description: 'Subject area' })
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiPropertyOptional({ description: 'Custom criteria for template' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  customCriteria?: string[];

  @ApiPropertyOptional({ description: 'Number of performance levels', minimum: 2, maximum: 6 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(2)
  @Max(6)
  levelCount?: number = 4;
}

// Clone Rubric DTO
export class CloneRubricDto {
  @ApiProperty({ description: 'Rubric ID to clone' })
  @IsString()
  @IsNotEmpty()
  rubricId: string;

  @ApiPropertyOptional({ description: 'New title for cloned rubric' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  newTitle?: string;

  @ApiPropertyOptional({ description: 'Whether to make clone public' })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({ description: 'Whether to make clone a template' })
  @IsOptional()
  @IsBoolean()
  isTemplate?: boolean;
}

// Export DTO
export class ExportRubricDto {
  @ApiProperty({ description: 'Rubric ID to export' })
  @IsString()
  @IsNotEmpty()
  rubricId: string;

  @ApiProperty({ description: 'Export format', enum: ExportFormat })
  @IsEnum(ExportFormat)
  format: ExportFormat;

  @ApiPropertyOptional({ description: 'Include assessment data' })
  @IsOptional()
  @IsBoolean()
  includeAssessments?: boolean;

  @ApiPropertyOptional({ description: 'Include analytics data' })
  @IsOptional()
  @IsBoolean()
  includeAnalytics?: boolean;
}

// Import DTO
export class ImportRubricDto {
  @ApiProperty({ description: 'Import format', enum: ExportFormat })
  @IsEnum(ExportFormat)
  format: ExportFormat;

  @ApiPropertyOptional({ description: 'Whether to make imported rubric public' })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @ApiPropertyOptional({ description: 'Whether to make imported rubric a template' })
  @IsOptional()
  @IsBoolean()
  isTemplate?: boolean;

  @ApiPropertyOptional({ description: 'Override title' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;

  @ApiPropertyOptional({ description: 'Override subject' })
  @IsOptional()
  @IsString()
  subject?: string;
}

// Response DTOs
export class RubricLevelResponseDto {
  @ApiProperty({ description: 'Level ID' })
  id: string;

  @ApiProperty({ description: 'Level name' })
  name: string;

  @ApiProperty({ description: 'Level description' })
  description: string;

  @ApiProperty({ description: 'Points for this level' })
  points: number;

  @ApiProperty({ description: 'Display order' })
  order: number;

  @ApiProperty({ description: 'Quality indicators', type: [String] })
  qualityIndicators: string[];

  @ApiPropertyOptional({ description: 'Level color code' })
  color?: string;
}

export class RubricCriterionResponseDto {
  @ApiProperty({ description: 'Criterion ID' })
  id: string;

  @ApiProperty({ description: 'Criterion name' })
  name: string;

  @ApiProperty({ description: 'Criterion description' })
  description: string;

  @ApiProperty({ description: 'Weight percentage' })
  weight: number;

  @ApiProperty({ description: 'Maximum points' })
  maxPoints: number;

  @ApiProperty({ description: 'Display order' })
  order: number;

  @ApiProperty({ description: 'Performance levels', type: [RubricLevelResponseDto] })
  levels: RubricLevelResponseDto[];

  @ApiProperty({ description: 'Whether this criterion is required' })
  isRequired: boolean;

  @ApiProperty({ description: 'Tags for categorization', type: [String] })
  tags: string[];
}

export class RubricResponseDto {
  @ApiProperty({ description: 'Rubric ID' })
  id: string;

  @ApiProperty({ description: 'Rubric title' })
  title: string;

  @ApiProperty({ description: 'Rubric description' })
  description: string;

  @ApiProperty({ description: 'Rubric type', enum: RubricType })
  type: RubricType;

  @ApiProperty({ description: 'Subject area' })
  subject: string;

  @ApiProperty({ description: 'Assessment type', enum: AssessmentType })
  assessmentType: AssessmentType;

  @ApiProperty({ description: 'Maximum possible score' })
  maxScore: number;

  @ApiProperty({ description: 'Passing score threshold' })
  passingScore: number;

  @ApiProperty({ description: 'Rubric criteria', type: [RubricCriterionResponseDto] })
  criteria: RubricCriterionResponseDto[];

  @ApiProperty({ description: 'Whether rubric is publicly visible' })
  isPublic: boolean;

  @ApiProperty({ description: 'Whether rubric is a template' })
  isTemplate: boolean;

  @ApiProperty({ description: 'Creator ID' })
  createdBy: string;

  @ApiProperty({ description: 'Creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Last update date' })
  updatedAt: Date;

  @ApiProperty({ description: 'Usage count' })
  usageCount: number;

  @ApiProperty({ description: 'Tags for categorization', type: [String] })
  tags: string[];

  @ApiProperty({ description: 'Additional metadata' })
  metadata: any;
}

export class RubricAssessmentResponseDto {
  @ApiProperty({ description: 'Assessment ID' })
  id: string;

  @ApiProperty({ description: 'Rubric ID' })
  rubricId: string;

  @ApiProperty({ description: 'Student ID' })
  studentId: string;

  @ApiProperty({ description: 'Assessor ID' })
  assessorId: string;

  @ApiPropertyOptional({ description: 'Submission ID' })
  submissionId?: string;

  @ApiProperty({ description: 'Rubric scores', type: [RubricScoreDto] })
  scores: RubricScoreDto[];

  @ApiProperty({ description: 'Overall score' })
  overallScore: number;

  @ApiProperty({ description: 'Overall letter grade' })
  overallGrade: string;

  @ApiProperty({ description: 'Overall feedback' })
  feedback: string;

  @ApiProperty({ description: 'Identified strengths', type: [String] })
  strengths: string[];

  @ApiProperty({ description: 'Areas for improvement', type: [String] })
  improvements: string[];

  @ApiProperty({ description: 'Time spent on assessment (minutes)' })
  timeSpent: number;

  @ApiProperty({ description: 'Assessment date' })
  assessmentDate: Date;

  @ApiProperty({ description: 'Whether assessment is finalized' })
  isFinalized: boolean;

  @ApiProperty({ description: 'Additional metadata' })
  metadata: any;
}

export class RubricSearchResponseDto {
  @ApiProperty({ description: 'Found rubrics', type: [RubricResponseDto] })
  rubrics: RubricResponseDto[];

  @ApiProperty({ description: 'Total number of rubrics found' })
  total: number;

  @ApiProperty({ description: 'Current page' })
  page: number;

  @ApiProperty({ description: 'Items per page' })
  limit: number;

  @ApiProperty({ description: 'Total number of pages' })
  totalPages: number;

  @ApiProperty({ description: 'Whether there are more pages' })
  hasNext: boolean;

  @ApiProperty({ description: 'Whether there are previous pages' })
  hasPrevious: boolean;
}

export class BulkAssessmentResponseDto {
  @ApiProperty({ description: 'Successfully processed assessments', type: [RubricAssessmentResponseDto] })
  successful: RubricAssessmentResponseDto[];

  @ApiProperty({ description: 'Failed assessments with error details' })
  failed: Array<{
    studentId: string;
    error: string;
  }>;

  @ApiProperty({ description: 'Total assessments processed' })
  totalProcessed: number;

  @ApiProperty({ description: 'Number of successful assessments' })
  successCount: number;

  @ApiProperty({ description: 'Number of failed assessments' })
  failureCount: number;
}

// Analytics DTOs
export class RubricAnalyticsResponseDto {
  @ApiProperty({ description: 'Rubric ID' })
  rubricId: string;

  @ApiProperty({ description: 'Total number of assessments' })
  totalAssessments: number;

  @ApiProperty({ description: 'Average score across all assessments' })
  averageScore: number;

  @ApiProperty({ description: 'Score distribution analysis' })
  scoreDistribution: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;

  @ApiProperty({ description: 'Criteria performance analysis' })
  criteriaAnalysis: Array<{
    criterionId: string;
    name: string;
    averageScore: number;
    mostCommonLevel: string;
    strengthArea: boolean;
    improvementArea: boolean;
  }>;

  @ApiProperty({ description: 'Reliability metrics' })
  reliability: {
    interRaterAgreement: number;
    cronbachAlpha: number;
    consistency: 'HIGH' | 'MODERATE' | 'LOW';
  };
}

// File Upload DTO
export class FileUploadDto {
  @ApiProperty({ type: 'string', format: 'binary', description: 'File to upload' })
  file: any;
}

// Validation Groups
export const ValidationGroups = {
  CREATE: 'create',
  UPDATE: 'update',
  SEARCH: 'search',
  ASSESSMENT: 'assessment'
} as const;