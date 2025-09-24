import { IsString, IsOptional, IsEnum, IsArray, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ConflictDetectionDto {
  @ApiProperty({ description: 'Semester ID for conflict detection' })
  @IsString()
  @IsUUID()
  semesterId: string;

  @ApiPropertyOptional({ description: 'Specific faculty ID to check conflicts for' })
  @IsOptional()
  @IsString()
  @IsUUID()
  facultyId?: string;

  @ApiPropertyOptional({ description: 'Specific room ID to check conflicts for' })
  @IsOptional()
  @IsString()
  @IsUUID()
  roomId?: string;

  @ApiPropertyOptional({ description: 'Specific course ID to check conflicts for' })
  @IsOptional()
  @IsString()
  @IsUUID()
  courseId?: string;

  @ApiPropertyOptional({ description: 'Specific section ID to check conflicts for' })
  @IsOptional()
  @IsString()
  @IsUUID()
  sectionId?: string;

  @ApiPropertyOptional({ description: 'Minimum severity level to include', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] })
  @IsOptional()
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

  @ApiPropertyOptional({ description: 'Types of conflicts to detect', enum: ['ROOM_CONFLICT', 'FACULTY_CONFLICT', 'TIME_OVERLAP', 'CAPACITY_CONFLICT', 'STUDENT_CONFLICT'] })
  @IsOptional()
  @IsArray()
  @IsEnum(['ROOM_CONFLICT', 'FACULTY_CONFLICT', 'TIME_OVERLAP', 'CAPACITY_CONFLICT', 'STUDENT_CONFLICT'], { each: true })
  conflictTypes?: ('ROOM_CONFLICT' | 'FACULTY_CONFLICT' | 'TIME_OVERLAP' | 'CAPACITY_CONFLICT' | 'STUDENT_CONFLICT')[];

  @ApiPropertyOptional({ description: 'Whether to include suggestions for resolving conflicts' })
  @IsOptional()
  includeSuggestions?: boolean = true;

  @ApiPropertyOptional({ description: 'Whether to perform real-time validation' })
  @IsOptional()
  realTime?: boolean = false;
}