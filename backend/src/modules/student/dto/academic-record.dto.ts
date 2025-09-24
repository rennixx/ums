import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsDateString,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AcademicStanding, SemesterType } from '@prisma/client';

export class CreateAcademicRecordDto {
  @ApiProperty({
    description: 'Student ID',
    example: 'student-id-123',
  })
  @IsString()
  studentId: string;

  @ApiProperty({
    description: 'Semester ID',
    example: 'semester-id-456',
  })
  @IsString()
  semesterId: string;

  @ApiProperty({
    description: 'Academic year',
    example: 2024,
    minimum: 1900,
    maximum: 2100,
  })
  @IsNumber()
  @Min(1900)
  @Max(2100)
  year: number;

  @ApiProperty({
    enum: SemesterType,
    description: 'Semester type',
    example: SemesterType.FALL,
  })
  @IsEnum(SemesterType)
  semesterType: SemesterType;

  @ApiPropertyOptional({
    description: 'Semester GPA',
    example: 3.75,
    minimum: 0.0,
    maximum: 4.0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.0)
  @Max(4.0)
  gpa?: number;

  @ApiProperty({
    description: 'Credits attempted this semester',
    example: 15,
    minimum: 0,
    maximum: 30,
  })
  @IsNumber()
  @Min(0)
  @Max(30)
  creditsAttempted: number;

  @ApiProperty({
    description: 'Credits earned this semester',
    example: 15,
    minimum: 0,
    maximum: 30,
  })
  @IsNumber()
  @Min(0)
  @Max(30)
  creditsEarned: number;

  @ApiProperty({
    description: 'Quality points earned',
    example: 56.25,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  qualityPoints: number;

  @ApiPropertyOptional({
    enum: AcademicStanding,
    description: 'Academic standing for this semester',
    default: AcademicStanding.GOOD_STANDING,
  })
  @IsOptional()
  @IsEnum(AcademicStanding)
  academicStanding?: AcademicStanding;
}

export class UpdateAcademicRecordDto {
  @ApiPropertyOptional({
    description: 'Semester GPA',
    minimum: 0.0,
    maximum: 4.0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.0)
  @Max(4.0)
  gpa?: number;

  @ApiPropertyOptional({
    description: 'Credits attempted this semester',
    minimum: 0,
    maximum: 30,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(30)
  creditsAttempted?: number;

  @ApiPropertyOptional({
    description: 'Credits earned this semester',
    minimum: 0,
    maximum: 30,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(30)
  creditsEarned?: number;

  @ApiPropertyOptional({
    description: 'Quality points earned',
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  qualityPoints?: number;

  @ApiPropertyOptional({
    enum: AcademicStanding,
    description: 'Academic standing for this semester',
  })
  @IsOptional()
  @IsEnum(AcademicStanding)
  academicStanding?: AcademicStanding;
}

export class AcademicRecordResponseDto {
  @ApiProperty({ description: 'Academic record ID' })
  id: string;

  @ApiProperty({ description: 'Student ID' })
  studentId: string;

  @ApiProperty({ description: 'Semester ID' })
  semesterId: string;

  @ApiProperty({ description: 'Academic year' })
  year: number;

  @ApiProperty({ description: 'Semester type' })
  semesterType: SemesterType;

  @ApiProperty({ description: 'Semester GPA' })
  gpa: number;

  @ApiProperty({ description: 'Credits attempted' })
  creditsAttempted: number;

  @ApiProperty({ description: 'Credits earned' })
  creditsEarned: number;

  @ApiProperty({ description: 'Quality points' })
  qualityPoints: number;

  @ApiProperty({ description: 'Academic standing' })
  academicStanding: AcademicStanding;

  @ApiProperty({ description: 'Semester information' })
  semester: {
    id: string;
    name: string;
    type: SemesterType;
    year: number;
    startDate: Date;
    endDate: Date;
  };

  @ApiProperty({ description: 'Record creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Record last update date' })
  updatedAt: Date;
}

export class AcademicSummaryDto {
  @ApiProperty({ description: 'Student ID' })
  studentId: string;

  @ApiProperty({ description: 'Overall cumulative GPA' })
  cumulativeGPA: number;

  @ApiProperty({ description: 'Total credits attempted' })
  totalCreditsAttempted: number;

  @ApiProperty({ description: 'Total credits earned' })
  totalCreditsEarned: number;

  @ApiProperty({ description: 'Total quality points' })
  totalQualityPoints: number;

  @ApiProperty({ description: 'Current academic standing' })
  currentAcademicStanding: AcademicStanding;

  @ApiProperty({ description: 'Semester-by-semester records' })
  semesterRecords: AcademicRecordResponseDto[];

  @ApiProperty({ description: 'GPA trend (last 4 semesters)' })
  gpaTrend: Array<{
    semester: string;
    gpa: number;
    year: number;
    semesterType: SemesterType;
  }>;

  @ApiProperty({ description: 'Academic achievements' })
  achievements: Array<{
    semester: string;
    achievement: string; // "Dean's List", "Honor Roll", etc.
    year: number;
  }>;
}