import { IsString, IsNotEmpty, IsArray, IsOptional, IsNumber, IsBoolean, IsDateString, ValidateNested, IsEnum, Min, Max, IsObject } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  AttendanceStatus, 
  TimeEntryType, 
  ShiftStatus, 
  OvertimeType, 
  ApprovalStatus, 
  ScheduleType, 
  ExceptionType, 
  ExceptionSeverity, 
  AdjustmentType, 
  TimesheetStatus, 
  ReportType 
} from '../services/time-attendance.service';

// ============================================================================
// BASIC DTOs
// ============================================================================

export class GeoLocationDto {
  @ApiProperty({ description: 'Latitude coordinate' })
  @IsNumber()
  latitude: number;

  @ApiProperty({ description: 'Longitude coordinate' })
  @IsNumber()
  longitude: number;

  @ApiProperty({ description: 'GPS accuracy in meters' })
  @IsNumber()
  accuracy: number;

  @ApiPropertyOptional({ description: 'Human-readable address' })
  @IsOptional()
  @IsString()
  address?: string;
}

export class DeviceInfoDto {
  @ApiProperty({ description: 'Unique device identifier' })
  @IsString()
  @IsNotEmpty()
  deviceId: string;

  @ApiProperty({ description: 'Device type', enum: ['mobile', 'web', 'kiosk', 'biometric'] })
  @IsEnum(['mobile', 'web', 'kiosk', 'biometric'])
  deviceType: 'mobile' | 'web' | 'kiosk' | 'biometric';

  @ApiProperty({ description: 'Platform/OS information' })
  @IsString()
  @IsNotEmpty()
  platform: string;

  @ApiProperty({ description: 'IP address of the device' })
  @IsString()
  @IsNotEmpty()
  ipAddress: string;

  @ApiPropertyOptional({ description: 'Browser user agent' })
  @IsOptional()
  @IsString()
  userAgent?: string;
}

export class WorkDayDto {
  @ApiProperty({ description: 'Day of week (0=Sunday, 1=Monday, etc.)' })
  @IsNumber()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @ApiProperty({ description: 'Whether this is a working day' })
  @IsBoolean()
  isWorkingDay: boolean;

  @ApiPropertyOptional({ description: 'Start time in HH:MM format' })
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional({ description: 'End time in HH:MM format' })
  @IsOptional()
  @IsString()
  endTime?: string;

  @ApiProperty({ description: 'Scheduled hours for this day' })
  @IsNumber()
  @Min(0)
  @Max(24)
  scheduledHours: number;

  @ApiProperty({ description: 'Break duration in minutes' })
  @IsNumber()
  @Min(0)
  breakDuration: number;

  @ApiProperty({ description: 'Lunch duration in minutes' })
  @IsNumber()
  @Min(0)
  lunchDuration: number;
}

// ============================================================================
// TIME ENTRY DTOs
// ============================================================================

export class ClockInDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiPropertyOptional({ description: 'Clock in timestamp' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  timestamp?: Date;

  @ApiPropertyOptional({ description: 'GPS location', type: GeoLocationDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => GeoLocationDto)
  location?: GeoLocationDto;

  @ApiPropertyOptional({ description: 'Device information', type: DeviceInfoDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => DeviceInfoDto)
  device?: DeviceInfoDto;

  @ApiPropertyOptional({ description: 'Optional notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ClockOutDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiPropertyOptional({ description: 'Clock out timestamp' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  timestamp?: Date;

  @ApiPropertyOptional({ description: 'GPS location', type: GeoLocationDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => GeoLocationDto)
  location?: GeoLocationDto;

  @ApiPropertyOptional({ description: 'Device information', type: DeviceInfoDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => DeviceInfoDto)
  device?: DeviceInfoDto;

  @ApiPropertyOptional({ description: 'Optional notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class RecordBreakDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Break action type', enum: ['start', 'end'] })
  @IsEnum(['start', 'end'])
  breakType: 'start' | 'end';

  @ApiPropertyOptional({ description: 'Break timestamp' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  timestamp?: Date;

  @ApiPropertyOptional({ description: 'Is this a lunch break?' })
  @IsOptional()
  @IsBoolean()
  isLunch?: boolean;

  @ApiPropertyOptional({ description: 'Optional notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateManualTimeEntryDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Type of time entry', enum: TimeEntryType })
  @IsEnum(TimeEntryType)
  entryType: TimeEntryType;

  @ApiProperty({ description: 'Entry timestamp' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  timestamp: Date;

  @ApiProperty({ description: 'Reason for manual entry' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiProperty({ description: 'User creating the entry' })
  @IsString()
  @IsNotEmpty()
  enteredBy: string;

  @ApiPropertyOptional({ description: 'Requires approval?' })
  @IsOptional()
  @IsBoolean()
  requiresApproval?: boolean;
}

// ============================================================================
// SCHEDULE DTOs
// ============================================================================

export class CreateWorkScheduleDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Schedule type', enum: ScheduleType })
  @IsEnum(ScheduleType)
  scheduleType: ScheduleType;

  @ApiProperty({ description: 'Schedule effective date' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  effectiveDate: Date;

  @ApiPropertyOptional({ description: 'Schedule expiration date' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  expirationDate?: Date;

  @ApiProperty({ description: 'Standard work hours per week' })
  @IsNumber()
  @Min(1)
  @Max(60)
  standardWorkHours: number;

  @ApiProperty({ description: 'Work days configuration', type: [WorkDayDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkDayDto)
  workDays: WorkDayDto[];

  @ApiProperty({ description: 'Time zone' })
  @IsString()
  @IsNotEmpty()
  timeZone: string;

  @ApiProperty({ description: 'User creating the schedule' })
  @IsString()
  @IsNotEmpty()
  createdBy: string;
}

export class UpdateWorkScheduleDto {
  @ApiPropertyOptional({ description: 'Schedule type', enum: ScheduleType })
  @IsOptional()
  @IsEnum(ScheduleType)
  scheduleType?: ScheduleType;

  @ApiPropertyOptional({ description: 'Schedule expiration date' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  expirationDate?: Date;

  @ApiPropertyOptional({ description: 'Standard work hours per week' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(60)
  standardWorkHours?: number;

  @ApiPropertyOptional({ description: 'Work days configuration', type: [WorkDayDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WorkDayDto)
  workDays?: WorkDayDto[];

  @ApiPropertyOptional({ description: 'Time zone' })
  @IsOptional()
  @IsString()
  timeZone?: string;

  @ApiPropertyOptional({ description: 'Is schedule active?' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// ============================================================================
// OVERTIME DTOs
// ============================================================================

export class RecordOvertimeDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Work date' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  workDate: Date;

  @ApiProperty({ description: 'Overtime type', enum: OvertimeType })
  @IsEnum(OvertimeType)
  overtimeType: OvertimeType;

  @ApiProperty({ description: 'Planned overtime hours' })
  @IsNumber()
  @Min(0.5)
  @Max(12)
  plannedHours: number;

  @ApiProperty({ description: 'Reason for overtime' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiPropertyOptional({ description: 'Is this pre-approved?' })
  @IsOptional()
  @IsBoolean()
  isPreApproved?: boolean;

  @ApiPropertyOptional({ description: 'Approving supervisor' })
  @IsOptional()
  @IsString()
  approvedBy?: string;

  @ApiPropertyOptional({ description: 'Cost center code' })
  @IsOptional()
  @IsString()
  costCenter?: string;

  @ApiPropertyOptional({ description: 'Project code' })
  @IsOptional()
  @IsString()
  projectCode?: string;
}

export class ApproveOvertimeDto {
  @ApiProperty({ description: 'Approval status', enum: ApprovalStatus })
  @IsEnum([ApprovalStatus.APPROVED, ApprovalStatus.REJECTED])
  approvalStatus: ApprovalStatus;

  @ApiProperty({ description: 'Approving user ID' })
  @IsString()
  @IsNotEmpty()
  approvedBy: string;

  @ApiPropertyOptional({ description: 'Approval notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

// ============================================================================
// TIMESHEET DTOs
// ============================================================================

export class GenerateTimesheetDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Period start date' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  periodStart: Date;

  @ApiProperty({ description: 'Period end date' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  periodEnd: Date;
}

export class SubmitTimesheetDto {
  @ApiProperty({ description: 'Timesheet ID' })
  @IsString()
  @IsNotEmpty()
  timesheetId: string;

  @ApiProperty({ description: 'User submitting the timesheet' })
  @IsString()
  @IsNotEmpty()
  submittedBy: string;

  @ApiPropertyOptional({ description: 'Submission notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class ApproveTimesheetDto {
  @ApiProperty({ description: 'Approval status', enum: ApprovalStatus })
  @IsEnum([ApprovalStatus.APPROVED, ApprovalStatus.REJECTED])
  approvalStatus: ApprovalStatus;

  @ApiProperty({ description: 'Approving supervisor ID' })
  @IsString()
  @IsNotEmpty()
  approvedBy: string;

  @ApiPropertyOptional({ description: 'Approval notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateTimeAdjustmentDto {
  @ApiProperty({ description: 'Adjustment type', enum: AdjustmentType })
  @IsEnum(AdjustmentType)
  type: AdjustmentType;

  @ApiProperty({ description: 'Hours to adjust' })
  @IsNumber()
  hours: number;

  @ApiPropertyOptional({ description: 'Hourly rate for adjustment' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rate?: number;

  @ApiProperty({ description: 'Reason for adjustment' })
  @IsString()
  @IsNotEmpty()
  reason: string;

  @ApiPropertyOptional({ description: 'Requires approval?' })
  @IsOptional()
  @IsBoolean()
  approvalRequired?: boolean;

  @ApiProperty({ description: 'Effective date of adjustment' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  effectiveDate: Date;

  @ApiProperty({ description: 'User creating the adjustment' })
  @IsString()
  @IsNotEmpty()
  createdBy: string;
}

// ============================================================================
// ATTENDANCE DTOs
// ============================================================================

export class AttendanceQueryDto {
  @ApiProperty({ description: 'Employee ID' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiPropertyOptional({ description: 'Start date for query' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for query' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Include exceptions?' })
  @IsOptional()
  @IsBoolean()
  includeExceptions?: boolean;

  @ApiPropertyOptional({ description: 'Include time entries?' })
  @IsOptional()
  @IsBoolean()
  includeTimeEntries?: boolean;
}

export class BulkAttendanceQueryDto {
  @ApiPropertyOptional({ description: 'Employee IDs to include', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employeeIds?: string[];

  @ApiPropertyOptional({ description: 'Department filter', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @ApiProperty({ description: 'Start date for query' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'End date for query' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ description: 'Attendance status filter', enum: AttendanceStatus })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  statusFilter?: AttendanceStatus;

  @ApiPropertyOptional({ description: 'Include exceptions?' })
  @IsOptional()
  @IsBoolean()
  includeExceptions?: boolean;
}

// ============================================================================
// REPORTING DTOs
// ============================================================================

export class ReportParametersDto {
  @ApiProperty({ description: 'Report start date' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate: Date;

  @ApiProperty({ description: 'Report end date' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate: Date;

  @ApiPropertyOptional({ description: 'Employee IDs to include', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employeeIds?: string[];

  @ApiPropertyOptional({ description: 'Departments to include', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @ApiPropertyOptional({ description: 'Locations to include', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  locations?: string[];

  @ApiPropertyOptional({ description: 'Include exceptions in report?' })
  @IsOptional()
  @IsBoolean()
  includeExceptions?: boolean;

  @ApiPropertyOptional({ description: 'Include overtime breakdown?' })
  @IsOptional()
  @IsBoolean()
  includeOvertimeBreakdown?: boolean;

  @ApiPropertyOptional({ description: 'Group report by', enum: ['employee', 'department', 'location'] })
  @IsOptional()
  @IsEnum(['employee', 'department', 'location'])
  groupBy?: 'employee' | 'department' | 'location';
}

export class GenerateAttendanceReportDto {
  @ApiProperty({ description: 'Report type', enum: ReportType })
  @IsEnum(ReportType)
  reportType: ReportType;

  @ApiProperty({ description: 'Report parameters', type: ReportParametersDto })
  @ValidateNested()
  @Type(() => ReportParametersDto)
  parameters: ReportParametersDto;

  @ApiProperty({ description: 'User generating the report' })
  @IsString()
  @IsNotEmpty()
  generatedBy: string;
}

// ============================================================================
// POLICY DTOs
// ============================================================================

export class CreateAttendancePolicyDto {
  @ApiProperty({ description: 'Policy name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Policy description' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Grace period in minutes' })
  @IsNumber()
  @Min(0)
  @Max(60)
  gracePeriodMinutes: number;

  @ApiProperty({ description: 'Tardiness threshold in minutes' })
  @IsNumber()
  @Min(1)
  @Max(120)
  tardyThresholdMinutes: number;

  @ApiProperty({ description: 'Maximum daily hours' })
  @IsNumber()
  @Min(8)
  @Max(24)
  maxDailyHours: number;

  @ApiProperty({ description: 'Maximum weekly hours' })
  @IsNumber()
  @Min(35)
  @Max(80)
  maxWeeklyHours: number;

  @ApiProperty({ description: 'Overtime threshold hours' })
  @IsNumber()
  @Min(8)
  @Max(12)
  overtimeThreshold: number;

  @ApiProperty({ description: 'Required break duration in minutes' })
  @IsNumber()
  @Min(15)
  @Max(60)
  requiredBreakDuration: number;

  @ApiProperty({ description: 'Maximum break duration in minutes' })
  @IsNumber()
  @Min(30)
  @Max(120)
  maxBreakDuration: number;

  @ApiPropertyOptional({ description: 'Geofence required for clock in/out?' })
  @IsOptional()
  @IsBoolean()
  geofenceRequired?: boolean;

  @ApiPropertyOptional({ description: 'Geofence radius in meters' })
  @IsOptional()
  @IsNumber()
  @Min(10)
  @Max(1000)
  geofenceRadius?: number;

  @ApiPropertyOptional({ description: 'Allowed device types', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  deviceRestrictions?: string[];

  @ApiProperty({ description: 'Policy effective date' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  effectiveDate: Date;

  @ApiPropertyOptional({ description: 'Policy expiration date' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  expirationDate?: Date;

  @ApiPropertyOptional({ description: 'Applicable roles', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableRoles?: string[];

  @ApiPropertyOptional({ description: 'Applicable departments', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableDepartments?: string[];

  @ApiProperty({ description: 'User creating the policy' })
  @IsString()
  @IsNotEmpty()
  createdBy: string;
}

export class UpdateAttendancePolicyDto {
  @ApiPropertyOptional({ description: 'Policy name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Policy description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Grace period in minutes' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(60)
  gracePeriodMinutes?: number;

  @ApiPropertyOptional({ description: 'Tardiness threshold in minutes' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(120)
  tardyThresholdMinutes?: number;

  @ApiPropertyOptional({ description: 'Maximum daily hours' })
  @IsOptional()
  @IsNumber()
  @Min(8)
  @Max(24)
  maxDailyHours?: number;

  @ApiPropertyOptional({ description: 'Maximum weekly hours' })
  @IsOptional()
  @IsNumber()
  @Min(35)
  @Max(80)
  maxWeeklyHours?: number;

  @ApiPropertyOptional({ description: 'Is policy active?' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Policy expiration date' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => value ? new Date(value) : undefined)
  expirationDate?: Date;
}

// ============================================================================
// EXCEPTION DTOs
// ============================================================================

export class ResolveAttendanceExceptionDto {
  @ApiProperty({ description: 'Resolution notes' })
  @IsString()
  @IsNotEmpty()
  notes: string;

  @ApiProperty({ description: 'User resolving the exception' })
  @IsString()
  @IsNotEmpty()
  resolvedBy: string;
}

export class AttendanceExceptionQueryDto {
  @ApiPropertyOptional({ description: 'Employee ID filter' })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ description: 'Exception type filter', enum: ExceptionType })
  @IsOptional()
  @IsEnum(ExceptionType)
  exceptionType?: ExceptionType;

  @ApiPropertyOptional({ description: 'Exception severity filter', enum: ExceptionSeverity })
  @IsOptional()
  @IsEnum(ExceptionSeverity)
  severity?: ExceptionSeverity;

  @ApiPropertyOptional({ description: 'Only unresolved exceptions?' })
  @IsOptional()
  @IsBoolean()
  unresolvedOnly?: boolean;

  @ApiPropertyOptional({ description: 'Start date for query' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for query' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}