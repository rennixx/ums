import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GradebookEntryDto {
  @ApiProperty()
  @IsString()
  studentId: string;

  @ApiProperty()
  @IsString()
  studentName: string;

  @ApiProperty()
  @IsString()
  studentEmail: string;

  @ApiProperty()
  @IsString()
  enrollmentStatus: string;

  @ApiProperty()
  @IsNumber()
  finalGrade: number;

  @ApiProperty()
  @IsString()
  letterGrade: string;

  @ApiProperty()
  @IsNumber()
  gpaPoints: number;

  @ApiProperty()
  lastUpdated: Date;
}

export class GradebookSummaryDto {
  @ApiProperty()
  @IsString()
  sectionId: string;

  @ApiProperty()
  @IsString()
  courseName: string;

  @ApiProperty()
  @IsNumber()
  totalStudents: number;

  @ApiProperty()
  @IsNumber()
  averageGrade: number;

  @ApiProperty()
  lastUpdated: Date;
}

export class GetGradebookResponseDto {
  @ApiProperty({ type: GradebookSummaryDto })
  @ValidateNested()
  @Type(() => GradebookSummaryDto)
  summary: GradebookSummaryDto;

  @ApiProperty({ type: [GradebookEntryDto] })
  @ValidateNested({ each: true })
  @Type(() => GradebookEntryDto)
  entries: GradebookEntryDto[];
}

export class BulkGradeUpdateItemDto {
  @ApiProperty()
  @IsString()
  studentId: string;

  @ApiProperty()
  @IsNumber()
  points: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comments?: string;
}

export class BulkGradeUpdateDto {
  @ApiProperty()
  @IsString()
  assessmentId: string;

  @ApiProperty({ type: [BulkGradeUpdateItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BulkGradeUpdateItemDto)
  grades: BulkGradeUpdateItemDto[];
}

export class GradeStatisticsDto {
  @ApiProperty()
  @IsNumber()
  average: number;

  @ApiProperty()
  @IsNumber()
  median: number;

  @ApiProperty()
  @IsNumber()
  standardDeviation: number;

  @ApiProperty()
  @IsNumber()
  min: number;

  @ApiProperty()
  @IsNumber()
  max: number;

  @ApiProperty()
  @IsNumber()
  count: number;
}

export class ExportFormatDto {
  @ApiPropertyOptional({ enum: ['csv', 'json'], default: 'csv' })
  @IsOptional()
  @IsString()
  format?: 'csv' | 'json';
}

export class GradebookQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  includeDropped?: boolean;
}