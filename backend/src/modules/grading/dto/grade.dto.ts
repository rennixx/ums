import { IsOptional, IsString, IsNumber, IsBoolean, IsJSON, Min } from 'class-validator';

export class CreateGradeDto {
  @IsString()
  @IsOptional()
  enrollmentId?: string;

  @IsString()
  studentId: string;

  @IsString()
  name: string;

  @IsNumber()
  @Min(0)
  points: number;

  @IsNumber()
  @Min(0)
  maxPoints: number;

  @IsString()
  @IsOptional()
  letterGrade?: string;

  @IsString()
  @IsOptional()
  comments?: string;
}

export class UpdateGradeDto {
  @IsNumber()
  @Min(0)
  @IsOptional()
  points?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  maxPoints?: number;

  @IsString()
  @IsOptional()
  letterGrade?: string;

  @IsString()
  @IsOptional()
  comments?: string;
}