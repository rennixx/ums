import { IsString, IsOptional, IsEnum, IsBoolean, IsArray, IsNumber, IsDate, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ExportOptionsDto {
  @ApiProperty({ enum: ['CSV', 'EXCEL', 'JSON', 'XML'] })
  @IsEnum(['CSV', 'EXCEL', 'JSON', 'XML'])
  format: 'CSV' | 'EXCEL' | 'JSON' | 'XML';

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  includeStudentInfo?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  includeAssessmentDetails?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  includeStatistics?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  includeComments?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => DateRangeDto)
  dateRange?: DateRangeDto;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  gradeTypes?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  sections?: string[];
}

export class DateRangeDto {
  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty()
  @IsDate()
  @Type(() => Date)
  endDate: Date;
}

export class ImportOptionsDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  validateOnly?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  updateExisting?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  createMissing?: boolean;

  @ApiProperty()
  @IsString()
  facultyId: string;
}

export class ValidationErrorDto {
  @ApiProperty()
  @IsNumber()
  row: number;

  @ApiProperty()
  @IsString()
  error: string;

  @ApiProperty()
  data: any;
}

export class ImportValidationResultDto {
  @ApiProperty()
  @IsBoolean()
  isValid: boolean;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  errors: string[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  warnings: string[];

  @ApiProperty()
  @IsNumber()
  rowsProcessed: number;

  @ApiProperty()
  @IsNumber()
  validRows: number;

  @ApiProperty()
  @IsNumber()
  invalidRows: number;

  @ApiProperty({ type: [Object] })
  @IsArray()
  preview: any[];
}

export class ImportSummaryDto {
  @ApiProperty()
  @IsNumber()
  gradesCreated: number;

  @ApiProperty()
  @IsNumber()
  gradesUpdated: number;

  @ApiProperty()
  @IsNumber()
  studentsProcessed: number;
}

export class BulkImportResultDto {
  @ApiProperty()
  @IsBoolean()
  success: boolean;

  @ApiProperty()
  @IsNumber()
  totalRows: number;

  @ApiProperty()
  @IsNumber()
  successfulImports: number;

  @ApiProperty()
  @IsNumber()
  failedImports: number;

  @ApiProperty({ type: [ValidationErrorDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ValidationErrorDto)
  errors: ValidationErrorDto[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  warnings: string[];

  @ApiProperty({ type: ImportSummaryDto })
  @ValidateNested()
  @Type(() => ImportSummaryDto)
  summary: ImportSummaryDto;
}

export class ValidationRulesDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  required: string[];

  @ApiProperty()
  dataTypes: { [key: string]: string };

  @ApiProperty()
  constraints: { [key: string]: any };
}

export class ExportTemplateDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty({ enum: ['CSV', 'EXCEL'] })
  @IsEnum(['CSV', 'EXCEL'])
  format: 'CSV' | 'EXCEL';

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  headers: string[];

  @ApiProperty({ type: [Object] })
  @IsArray()
  sampleData: any[];

  @ApiProperty({ type: ValidationRulesDto })
  @ValidateNested()
  @Type(() => ValidationRulesDto)
  validationRules: ValidationRulesDto;
}

export class GradeUpdateDto {
  @ApiProperty()
  @IsString()
  gradeId: string;

  @ApiProperty()
  @ValidateNested()
  @Type(() => GradeUpdatesDto)
  updates: GradeUpdatesDto;
}

export class GradeUpdatesDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  points?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  percentage?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  letterGrade?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comments?: string;
}

export class BulkUpdateGradesDto {
  @ApiProperty({ type: [GradeUpdateDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GradeUpdateDto)
  updates: GradeUpdateDto[];

  @ApiProperty()
  @IsString()
  facultyId: string;
}

export class ExportHistoryOptionsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  includeDeleted?: boolean;
}

export class SyncOptionsDto {
  @ApiProperty({ enum: ['IMPORT', 'EXPORT', 'BIDIRECTIONAL'] })
  @IsEnum(['IMPORT', 'EXPORT', 'BIDIRECTIONAL'])
  direction: 'IMPORT' | 'EXPORT' | 'BIDIRECTIONAL';

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;

  @ApiPropertyOptional({ enum: ['OVERWRITE', 'MERGE', 'SKIP'], default: 'MERGE' })
  @IsOptional()
  @IsEnum(['OVERWRITE', 'MERGE', 'SKIP'])
  conflictResolution?: 'OVERWRITE' | 'MERGE' | 'SKIP';
}

export class ExternalSyncResultDto {
  @ApiProperty()
  @IsBoolean()
  success: boolean;

  @ApiProperty()
  @IsNumber()
  syncedRecords: number;

  @ApiProperty()
  @IsNumber()
  conflicts: number;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  errors: string[];
}

export class ExportResponseDto {
  @ApiProperty()
  @IsString()
  filename: string;

  @ApiProperty()
  @IsString()
  mimeType: string;

  @ApiProperty()
  @IsNumber()
  size: number;

  @ApiProperty()
  @IsDate()
  exportDate: Date;

  @ApiProperty()
  @IsNumber()
  recordCount: number;
}

export class ImportFileDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  file: any;
}

export class TemplateRequestDto {
  @ApiProperty({ enum: ['BASIC_GRADES', 'DETAILED_GRADES', 'STUDENT_ROSTER', 'ASSESSMENT_SCORES'] })
  @IsEnum(['BASIC_GRADES', 'DETAILED_GRADES', 'STUDENT_ROSTER', 'ASSESSMENT_SCORES'])
  templateType: 'BASIC_GRADES' | 'DETAILED_GRADES' | 'STUDENT_ROSTER' | 'ASSESSMENT_SCORES';

  @ApiPropertyOptional({ enum: ['CSV', 'EXCEL'], default: 'CSV' })
  @IsOptional()
  @IsEnum(['CSV', 'EXCEL'])
  format?: 'CSV' | 'EXCEL';
}

export class BatchProcessingStatusDto {
  @ApiProperty()
  @IsString()
  jobId: string;

  @ApiProperty({ enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'] })
  @IsEnum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'])
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

  @ApiProperty()
  @IsNumber()
  progress: number;

  @ApiProperty()
  @IsNumber()
  totalRecords: number;

  @ApiProperty()
  @IsNumber()
  processedRecords: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiProperty()
  @IsDate()
  startedAt: Date;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDate()
  completedAt?: Date;
}

export class DataMappingDto {
  @ApiProperty()
  @IsString()
  sourceField: string;

  @ApiProperty()
  @IsString()
  targetField: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  transformation?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  required?: boolean;
}

export class ImportMappingDto {
  @ApiProperty({ type: [DataMappingDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DataMappingDto)
  fieldMappings: DataMappingDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested()
  @Type(() => ImportOptionsDto)
  options?: ImportOptionsDto;
}

export class ExportScheduleDto {
  @ApiProperty()
  @IsString()
  scheduleId: string;

  @ApiProperty()
  @IsString()
  courseName: string;

  @ApiProperty({ enum: ['DAILY', 'WEEKLY', 'MONTHLY'] })
  @IsEnum(['DAILY', 'WEEKLY', 'MONTHLY'])
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY';

  @ApiProperty({ enum: ['CSV', 'EXCEL', 'JSON'] })
  @IsEnum(['CSV', 'EXCEL', 'JSON'])
  format: 'CSV' | 'EXCEL' | 'JSON';

  @ApiProperty()
  @IsString()
  destinationEmail: string;

  @ApiProperty()
  @IsBoolean()
  isActive: boolean;

  @ApiProperty()
  @IsDate()
  nextExecution: Date;

  @ApiProperty()
  @IsDate()
  lastExecution: Date;
}