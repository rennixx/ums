import { IsString, IsOptional, IsBoolean, IsInt, IsDateString, IsEnum, IsNumber, IsArray, ValidateNested, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  DayOfWeek,
  SemesterType
} from '@prisma/client';

// ==================== TIME SLOT DTOs ====================

export class CreateTimeSlotDto {
  @ApiProperty({ enum: DayOfWeek })
  @IsEnum(DayOfWeek)
  dayOfWeek: DayOfWeek;

  @ApiProperty({ example: "08:00", description: "Start time in HH:MM format" })
  @IsString()
  startTime: string;

  @ApiProperty({ example: "09:30", description: "End time in HH:MM format" })
  @IsString()
  endTime: string;

  @ApiProperty({ example: 90, description: "Duration in minutes" })
  @IsInt()
  @Min(15)
  @Max(480)
  duration: number;

  @ApiPropertyOptional({ default: 'STANDARD' })
  @IsOptional()
  @IsString()
  type?: string; // Will be 'STANDARD' | 'EXTENDED' | 'COMPRESSED' | 'CUSTOM' | 'BREAK' | 'LUNCH'

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateTimeSlotDto {
  @ApiPropertyOptional({ enum: DayOfWeek })
  @IsOptional()
  @IsEnum(DayOfWeek)
  dayOfWeek?: DayOfWeek;

  @ApiPropertyOptional({ example: "08:00" })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional({ example: "09:30" })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiPropertyOptional({ example: 90 })
  @IsOptional()
  @IsInt()
  @Min(15)
  @Max(480)
  duration?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class TimeSlotResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: DayOfWeek })
  dayOfWeek: DayOfWeek;

  @ApiProperty()
  startTime: string;

  @ApiProperty()
  endTime: string;

  @ApiProperty()
  duration: number;

  @ApiProperty()
  type: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

// ==================== ROOM DTOs ====================

export class CreateRoomDto {
  @ApiProperty({ example: "Science Building" })
  @IsString()
  building: string;

  @ApiProperty({ example: "101" })
  @IsString()
  roomNumber: string;

  @ApiPropertyOptional({ example: "Physics Lab 1" })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ default: 'CLASSROOM' })
  @IsOptional()
  @IsString()
  type?: string; // Will be RoomType enum values

  @ApiProperty({ example: 30 })
  @IsInt()
  @Min(1)
  @Max(1000)
  capacity: number;

  @ApiPropertyOptional({ example: ["projector", "whiteboard", "ac"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @ApiPropertyOptional({ example: ["laptop", "microphone"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  equipment?: string[];

  @ApiPropertyOptional({ example: ["wheelchair_accessible", "hearing_loop"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  accessibility?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  bookingPolicy?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  maintenanceNotes?: string;
}

export class UpdateRoomDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  building?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roomNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  capacity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  equipment?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  accessibility?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  bookingPolicy?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  maintenanceNotes?: string;
}

export class RoomResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  building: string;

  @ApiProperty()
  roomNumber: string;

  @ApiProperty()
  name?: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  capacity: number;

  @ApiProperty()
  features?: string[];

  @ApiProperty()
  equipment?: string[];

  @ApiProperty()
  accessibility?: string[];

  @ApiProperty()
  description?: string;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  bookingPolicy?: any;

  @ApiProperty()
  maintenanceNotes?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

// ==================== SCHEDULE BLOCK DTOs ====================

export class CreateScheduleBlockDto {
  @ApiProperty()
  @IsString()
  semesterId: string;

  @ApiProperty({ description: "Course ID" })
  @IsString()
  courseId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sectionId?: string;

  @ApiProperty({ description: "Faculty ID" })
  @IsString()
  facultyId: string;

  @ApiProperty({ description: "Room ID" })
  @IsString()
  roomId: string;

  @ApiProperty()
  @IsString()
  timeSlotId: string;

  @ApiProperty({ enum: DayOfWeek })
  @IsEnum(DayOfWeek)
  dayOfWeek: DayOfWeek;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ default: 'COURSE_LECTURE' })
  @IsOptional()
  @IsString()
  type?: string; // Will be ScheduleBlockType enum

  @ApiPropertyOptional({ default: 'SCHEDULED' })
  @IsOptional()
  @IsString()
  status?: string; // Will be ScheduleStatus enum

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  priority?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiProperty()
  @IsDateString()
  startDate: string;

  @ApiProperty()
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ description: "Recurrence pattern" })
  @IsOptional()
  recurrencePattern?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  exceptions?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  metadata?: any;

  @ApiPropertyOptional({ description: "Override conflicts during creation", default: false })
  @IsOptional()
  @IsBoolean()
  overrideConflicts?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  createdBy?: string;
}

export class UpdateScheduleBlockDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  semesterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sectionId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  facultyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roomId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  timeSlotId?: string;

  @ApiPropertyOptional({ enum: DayOfWeek })
  @IsOptional()
  @IsEnum(DayOfWeek)
  dayOfWeek?: DayOfWeek;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  priority?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: "Recurrence pattern" })
  @IsOptional()
  recurrencePattern?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  exceptions?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  metadata?: any;

  @ApiPropertyOptional({ description: "Override conflicts during update", default: false })
  @IsOptional()
  @IsBoolean()
  overrideConflicts?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  approvedBy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  approvedAt?: string;
}

export class ScheduleBlockResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  semesterId: string;

  @ApiProperty()
  courseId?: string;

  @ApiProperty()
  sectionId?: string;

  @ApiProperty()
  facultyId?: string;

  @ApiProperty()
  roomId?: string;

  @ApiProperty()
  timeSlotId: string;

  @ApiProperty()
  title?: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  status: string;

  @ApiProperty()
  priority: number;

  @ApiProperty()
  isRecurring: boolean;

  @ApiProperty()
  startDate: Date;

  @ApiProperty()
  endDate: Date;

  @ApiProperty()
  exceptions?: Date[];

  @ApiProperty()
  notes?: string;

  @ApiProperty()
  metadata?: any;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  @ApiProperty()
  createdBy?: string;

  @ApiProperty()
  approvedBy?: string;

  @ApiProperty()
  approvedAt?: Date;
}

// ==================== AVAILABILITY DTOs ====================

export class CreateFacultyAvailabilityDto {
  @ApiProperty()
  @IsString()
  facultyId: string;

  @ApiProperty()
  @IsString()
  timeSlotId: string;

  @ApiProperty()
  @IsString()
  semesterId: string;

  @ApiPropertyOptional({ default: 'AVAILABLE' })
  @IsOptional()
  @IsString()
  type?: string; // Will be AvailabilityType enum

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  priority?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  exceptions?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  workloadLimit?: number;
}

export class UpdateFacultyAvailabilityDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  facultyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  timeSlotId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  semesterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  priority?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  exceptions?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  workloadLimit?: number;
}

export class FacultyAvailabilityResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  facultyId: string;

  @ApiProperty()
  timeSlotId: string;

  @ApiProperty()
  semesterId: string;

  @ApiProperty()
  type: string;

  @ApiProperty()
  priority: number;

  @ApiProperty()
  notes?: string;

  @ApiProperty()
  startDate?: Date;

  @ApiProperty()
  endDate?: Date;

  @ApiProperty()
  isRecurring: boolean;

  @ApiProperty()
  exceptions?: any;

  @ApiProperty()
  workloadLimit?: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

// ==================== CONFLICT DTOs ====================

export class SchedulingConflictResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  type: string; // ConflictType enum

  @ApiProperty()
  severity: string; // ConflictSeverity enum

  @ApiProperty()
  description: string;

  @ApiProperty()
  scheduleBlockId?: string;

  @ApiProperty()
  affectedBlocks: string[];

  @ApiProperty()
  constraint?: string;

  @ApiProperty()
  autoResolvable: boolean;

  @ApiProperty()
  resolution?: string;

  @ApiProperty()
  status: string; // ConflictStatus enum

  @ApiProperty()
  detectedAt: Date;

  @ApiProperty()
  resolvedAt?: Date;

  @ApiProperty()
  resolvedBy?: string;

  @ApiProperty()
  metadata?: any;
}

// ==================== QUERY DTOs ====================

export class ScheduleQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  semesterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  facultyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roomId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ enum: DayOfWeek })
  @IsOptional()
  @IsEnum(DayOfWeek)
  dayOfWeek?: DayOfWeek;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  timeSlotId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sectionId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  building?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roomType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  minCapacity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  includeSchedule?: boolean;

  @ApiPropertyOptional({ description: "Include detailed relations", default: true })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  includeDetails?: boolean;

  @ApiPropertyOptional({ description: "Skip number of records" })
  @IsOptional()
  @IsInt()
  @Min(0)
  skip?: number;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ default: 'startDate' })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiPropertyOptional({ default: 'asc' })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';
}

export class AvailabilityQueryDto {
  @ApiProperty()
  @IsString()
  semesterId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  facultyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  roomId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  timeSlotId?: string;

  @ApiPropertyOptional({ enum: DayOfWeek })
  @IsOptional()
  @IsEnum(DayOfWeek)
  dayOfWeek?: DayOfWeek;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  date?: string;
}

export class ConflictQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  semesterId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  severity?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  scheduleBlockId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoResolvable?: boolean;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

// ==================== BULK OPERATION DTOs ====================

export class BulkCreateScheduleBlockDto {
  @ApiProperty({ type: [CreateScheduleBlockDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateScheduleBlockDto)
  scheduleBlocks: CreateScheduleBlockDto[];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  skipConflictCheck?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  autoResolveConflicts?: boolean;
}

export class BulkUpdateScheduleBlockDto {
  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  ids: string[];

  @ApiProperty()
  @ValidateNested()
  @Type(() => UpdateScheduleBlockDto)
  updateData: UpdateScheduleBlockDto;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  skipConflictCheck?: boolean;
}

export class BulkDeleteScheduleBlockDto {
  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  ids: string[];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  cascade?: boolean;
}

// ==================== BULK OPERATIONS DTOs ====================

export class BulkScheduleOperationDto {
  @ApiProperty({ description: "Array of schedule blocks for bulk operations", type: [CreateScheduleBlockDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateScheduleBlockDto)
  scheduleBlocks: (CreateScheduleBlockDto & { id?: string })[];

  @ApiPropertyOptional({ description: "Continue on individual failures", default: true })
  @IsOptional()
  @IsBoolean()
  continueOnError?: boolean;

  @ApiPropertyOptional({ description: "Override conflicts for all operations", default: false })
  @IsOptional()
  @IsBoolean()
  overrideConflicts?: boolean;
}

// ==================== CONFLICT RESOLUTION DTOs ====================

export class ConflictResolutionDto {
  @ApiProperty({ description: "Array of conflict IDs to resolve" })
  @IsArray()
  @IsString({ each: true })
  conflictIds: string[];

  @ApiProperty({ description: "Resolution strategy" })
  @IsString()
  strategy: 'AUTO_REASSIGN_ROOM' | 'AUTO_REASSIGN_TIME' | 'AUTO_REASSIGN_FACULTY' | 'MANUAL_REVIEW' | 'OVERRIDE';

  @ApiPropertyOptional({ description: "Resolution preferences" })
  @IsOptional()
  preferences?: {
    preferredBuildings?: string[];
    preferredTimeSlots?: string[];
    maxTravelTime?: number;
    prioritizeRoomFeatures?: boolean;
  };

  @ApiPropertyOptional({ description: "Override user preferences", default: false })
  @IsOptional()
  @IsBoolean()
  overridePreferences?: boolean;
}

// ==================== SCHEDULE OPTIMIZATION DTOs ====================

export class ScheduleOptimizationDto {
  @ApiProperty({ description: "Semester ID for optimization" })
  @IsString()
  semesterId: string;

  @ApiPropertyOptional({ description: "Optimization constraints" })
  @IsOptional()
  constraints?: {
    preserveExistingSchedules?: boolean;
    maxRoomChanges?: number;
    maxTimeChanges?: number;
    respectFacultyPreferences?: boolean;
  };

  @ApiPropertyOptional({ description: "Optimization objectives" })
  @IsOptional()
  objectives?: {
    minimizeConflicts?: number;
    maximizeRoomUtilization?: number;
    minimizeFacultyTravelTime?: number;
    balanceWorkload?: number;
  };

  @ApiPropertyOptional({ description: "Maximum optimization iterations", default: 100 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  maxIterations?: number;

  @ApiPropertyOptional({ description: "Optimization timeout in seconds", default: 300 })
  @IsOptional()
  @IsInt()
  @Min(30)
  @Max(3600)
  timeoutSeconds?: number;
}

// ==================== RESPONSE DTOs ====================

export class PaginatedScheduleResponseDto {
  @ApiProperty({ type: [ScheduleBlockResponseDto] })
  data: ScheduleBlockResponseDto[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;

  @ApiProperty()
  totalPages: number;

  @ApiProperty()
  hasNext: boolean;

  @ApiProperty()
  hasPrev: boolean;
}

export class PaginatedConflictResponseDto {
  @ApiProperty({ type: [SchedulingConflictResponseDto] })
  data: SchedulingConflictResponseDto[];

  @ApiProperty()
  total: number;

  @ApiProperty()
  page: number;

  @ApiProperty()
  limit: number;

  @ApiProperty()
  totalPages: number;

  @ApiProperty()
  hasNext: boolean;

  @ApiProperty()
  hasPrev: boolean;
}

export class BulkOperationResponseDto {
  @ApiProperty()
  success: boolean;

  @ApiProperty()
  processed: number;

  @ApiProperty()
  failed: number;

  @ApiProperty()
  errors: string[];

  @ApiProperty()
  warnings: string[];

  @ApiProperty()
  conflicts?: SchedulingConflictResponseDto[];
}

// ==================== TIMETABLE GENERATION DTOs ====================

export class TimetableGenerationDto {
  @ApiProperty({ description: "Semester ID for timetable generation" })
  @IsString()
  semesterId: string;

  @ApiPropertyOptional({ description: "Algorithm to use for generation", default: "GENETIC" })
  @IsOptional()
  @IsString()
  algorithm?: string; // 'GENETIC' | 'SIMULATED_ANNEALING' | 'CONSTRAINT_SATISFACTION'

  @ApiPropertyOptional({ description: "Optimization criteria weights" })
  @IsOptional()
  optimizationWeights?: {
    facultyPreferences?: number;
    roomUtilization?: number;
    studentConvenience?: number;
    travelTimeMinimization?: number;
  };

  @ApiPropertyOptional({ description: "Constraints to enforce" })
  @IsOptional()
  constraints?: {
    maxConsecutiveHours?: number;
    minimumBreakBetweenClasses?: number;
    preferredTimeSlots?: string[];
    blockedTimeSlots?: string[];
  };

  @ApiPropertyOptional({ description: "Generation parameters" })
  @IsOptional()
  parameters?: {
    populationSize?: number;
    generations?: number;
    mutationRate?: number;
    crossoverRate?: number;
  };
}