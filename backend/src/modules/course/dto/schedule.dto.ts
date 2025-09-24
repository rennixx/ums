import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  ValidateNested,
  IsArray,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  DayOfWeek,
  ScheduleType,
  SemesterType,
} from '@prisma/client';

export class TimeSlotDto {
  @ApiProperty({
    description: 'Start time in HH:MM format',
    example: '09:00',
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
  })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Start time must be in HH:MM format (24-hour)',
  })
  startTime: string;

  @ApiProperty({
    description: 'End time in HH:MM format',
    example: '10:30',
    pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$',
  })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'End time must be in HH:MM format (24-hour)',
  })
  endTime: string;
}

export class CreateCourseScheduleDto {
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

  @ApiProperty({
    enum: DayOfWeek,
    description: 'Day of the week',
  })
  @IsEnum(DayOfWeek)
  dayOfWeek: DayOfWeek;

  @ApiProperty({
    description: 'Start time in HH:MM format',
    example: '09:00',
  })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Start time must be in HH:MM format (24-hour)',
  })
  startTime: string;

  @ApiProperty({
    description: 'End time in HH:MM format',
    example: '10:30',
  })
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'End time must be in HH:MM format (24-hour)',
  })
  endTime: string;

  @ApiPropertyOptional({
    description: 'Room number or identifier',
    example: 'CS-101',
  })
  @IsOptional()
  @IsString()
  room?: string;

  @ApiPropertyOptional({
    description: 'Building name or identifier',
    example: 'Computer Science Building',
  })
  @IsOptional()
  @IsString()
  building?: string;

  @ApiPropertyOptional({
    enum: ScheduleType,
    description: 'Type of scheduled session',
    default: ScheduleType.LECTURE,
  })
  @IsOptional()
  @IsEnum(ScheduleType)
  scheduleType?: ScheduleType;
}

export class UpdateCourseScheduleDto {
  @ApiPropertyOptional({
    enum: DayOfWeek,
    description: 'Day of the week',
  })
  @IsOptional()
  @IsEnum(DayOfWeek)
  dayOfWeek?: DayOfWeek;

  @ApiPropertyOptional({
    description: 'Start time in HH:MM format',
    example: '09:00',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'Start time must be in HH:MM format (24-hour)',
  })
  startTime?: string;

  @ApiPropertyOptional({
    description: 'End time in HH:MM format',
    example: '10:30',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
    message: 'End time must be in HH:MM format (24-hour)',
  })
  endTime?: string;

  @ApiPropertyOptional({
    description: 'Room number',
  })
  @IsOptional()
  @IsString()
  room?: string;

  @ApiPropertyOptional({
    description: 'Building name',
  })
  @IsOptional()
  @IsString()
  building?: string;

  @ApiPropertyOptional({
    enum: ScheduleType,
    description: 'Schedule type',
  })
  @IsOptional()
  @IsEnum(ScheduleType)
  scheduleType?: ScheduleType;

  @ApiPropertyOptional({
    description: 'Active status',
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class WeeklyScheduleDto {
  @ApiProperty({
    description: 'Course schedule for the week',
    type: [CreateCourseScheduleDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateCourseScheduleDto)
  schedules: CreateCourseScheduleDto[];
}

export class ScheduleConflictDto {
  @ApiProperty({
    description: 'Conflicting course/schedule ID',
  })
  conflictId: string;

  @ApiProperty({
    description: 'Type of conflict',
    enum: ['faculty', 'room', 'time'],
  })
  type: 'faculty' | 'room' | 'time';

  @ApiProperty({
    description: 'Conflict description',
  })
  description: string;

  @ApiProperty({
    description: 'Conflicting time details',
  })
  timeDetails: {
    dayOfWeek: DayOfWeek;
    startTime: string;
    endTime: string;
    room?: string;
  };
}

export class ScheduleValidationDto {
  @ApiProperty({
    description: 'Whether the schedule is valid',
  })
  isValid: boolean;

  @ApiPropertyOptional({
    description: 'List of conflicts if any',
    type: [ScheduleConflictDto],
  })
  conflicts?: ScheduleConflictDto[];

  @ApiPropertyOptional({
    description: 'Validation warnings',
  })
  warnings?: string[];
}

export class CourseScheduleResponseDto {
  @ApiProperty({
    description: 'Schedule ID',
  })
  id: string;

  @ApiProperty({
    description: 'Course ID',
  })
  courseId: string;

  @ApiProperty({
    description: 'Semester ID',
  })
  semesterId: string;

  @ApiProperty({
    enum: DayOfWeek,
    description: 'Day of the week',
  })
  dayOfWeek: DayOfWeek;

  @ApiProperty({
    description: 'Start time',
  })
  startTime: string;

  @ApiProperty({
    description: 'End time',
  })
  endTime: string;

  @ApiPropertyOptional({
    description: 'Room',
  })
  room?: string;

  @ApiPropertyOptional({
    description: 'Building',
  })
  building?: string;

  @ApiProperty({
    enum: ScheduleType,
    description: 'Schedule type',
  })
  scheduleType: ScheduleType;

  @ApiProperty({
    description: 'Active status',
  })
  isActive: boolean;

  @ApiProperty({
    description: 'Creation date',
  })
  createdAt: string;

  @ApiProperty({
    description: 'Last update date',
  })
  updatedAt: string;

  @ApiPropertyOptional({
    description: 'Course information',
  })
  course?: any;

  @ApiPropertyOptional({
    description: 'Semester information',
  })
  semester?: any;
}

export class ScheduleSearchDto {
  @ApiPropertyOptional({
    description: 'Semester ID',
  })
  @IsOptional()
  @IsString()
  semesterId?: string;

  @ApiPropertyOptional({
    description: 'Department ID',
  })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({
    description: 'Faculty ID',
  })
  @IsOptional()
  @IsString()
  facultyId?: string;

  @ApiPropertyOptional({
    description: 'Room filter',
  })
  @IsOptional()
  @IsString()
  room?: string;

  @ApiPropertyOptional({
    description: 'Building filter',
  })
  @IsOptional()
  @IsString()
  building?: string;

  @ApiPropertyOptional({
    enum: DayOfWeek,
    description: 'Day of week filter',
  })
  @IsOptional()
  @IsEnum(DayOfWeek)
  dayOfWeek?: DayOfWeek;

  @ApiPropertyOptional({
    enum: ScheduleType,
    description: 'Schedule type filter',
  })
  @IsOptional()
  @IsEnum(ScheduleType)
  scheduleType?: ScheduleType;

  @ApiPropertyOptional({
    description: 'Start time filter (HH:MM)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
  startTimeAfter?: string;

  @ApiPropertyOptional({
    description: 'End time filter (HH:MM)',
  })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
  endTimeBefore?: string;
}