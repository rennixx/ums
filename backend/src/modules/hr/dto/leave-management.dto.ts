import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { 
  IsString, IsNotEmpty, IsEnum, IsDateString, IsOptional, IsNumber, 
  IsBoolean, IsArray, ValidateNested, IsEmail, Min, Max, Length,
  IsUUID, IsIn, ArrayMinSize, ArrayMaxSize
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Import enums from service
import { 
  LeaveType, LeaveStatus, LeavePriority, ApprovalLevel, HolidayType 
} from '../services/leave-management.service';

// Base DTOs for nested objects
export class RecurringPatternDto {
  @ApiProperty({ description: 'Frequency of recurrence', enum: ['daily', 'weekly', 'monthly', 'yearly'] })
  @IsString()
  @IsIn(['daily', 'weekly', 'monthly', 'yearly'])
  frequency: string;

  @ApiProperty({ description: 'Interval between occurrences', example: 1 })
  @IsNumber()
  @Min(1)
  @Max(365)
  interval: number;

  @ApiPropertyOptional({ description: 'Days of week for weekly recurrence', example: [1, 3, 5] })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  daysOfWeek?: number[];

  @ApiPropertyOptional({ description: 'Day of month for monthly recurrence', example: 15 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(31)
  dayOfMonth?: number;

  @ApiPropertyOptional({ description: 'Month of year for yearly recurrence', example: 6 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(12)
  monthOfYear?: number;

  @ApiPropertyOptional({ description: 'End date for recurrence', example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate?: Date;

  @ApiPropertyOptional({ description: 'Number of occurrences', example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  occurrences?: number;
}

export class BlackoutPeriodDto {
  @ApiProperty({ description: 'Blackout period name', example: 'Year-end closing' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  name: string;

  @ApiProperty({ description: 'Start date of blackout period', example: '2024-12-20' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate: Date;

  @ApiProperty({ description: 'End date of blackout period', example: '2024-12-31' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate: Date;

  @ApiPropertyOptional({ description: 'Description of blackout period' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  description?: string;

  @ApiProperty({ description: 'Applicable departments', example: ['HR', 'Finance'] })
  @IsArray()
  @IsString({ each: true })
  applicableDepartments: string[];

  @ApiProperty({ description: 'Exempt employees', example: ['emp001', 'emp002'] })
  @IsArray()
  @IsString({ each: true })
  exemptEmployees: string[];

  @ApiProperty({ description: 'Severity level', enum: ['strict', 'preference', 'warning'] })
  @IsString()
  @IsIn(['strict', 'preference', 'warning'])
  severity: string;
}

// Leave Request DTOs
export class CreateLeaveRequestDto {
  @ApiProperty({ description: 'Employee ID', example: 'emp001' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Employee name', example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  employeeName: string;

  @ApiProperty({ description: 'Employee email', example: 'john.doe@university.edu' })
  @IsEmail()
  employeeEmail: string;

  @ApiProperty({ description: 'Department ID', example: 'dept001' })
  @IsString()
  @IsNotEmpty()
  departmentId: string;

  @ApiProperty({ description: 'Department name', example: 'Computer Science' })
  @IsString()
  @IsNotEmpty()
  departmentName: string;

  @ApiProperty({ description: 'Supervisor ID', example: 'mgr001' })
  @IsString()
  @IsNotEmpty()
  supervisorId: string;

  @ApiProperty({ description: 'Type of leave', enum: LeaveType, example: LeaveType.VACATION })
  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @ApiProperty({ description: 'Leave start date', example: '2024-06-01' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate: Date;

  @ApiProperty({ description: 'Leave end date', example: '2024-06-05' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate: Date;

  @ApiProperty({ description: 'Reason for leave', example: 'Family vacation' })
  @IsString()
  @IsNotEmpty()
  @Length(10, 1000)
  reason: string;

  @ApiPropertyOptional({ description: 'Additional comments' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comments?: string;

  @ApiPropertyOptional({ description: 'Priority level', enum: LeavePriority, example: LeavePriority.NORMAL })
  @IsOptional()
  @IsEnum(LeavePriority)
  priority?: LeavePriority;

  @ApiPropertyOptional({ description: 'Is emergency leave', example: false })
  @IsOptional()
  @IsBoolean()
  isEmergency?: boolean;

  @ApiPropertyOptional({ description: 'Is recurring leave', example: false })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiPropertyOptional({ description: 'Recurring pattern configuration' })
  @IsOptional()
  @ValidateNested()
  @Type(() => RecurringPatternDto)
  recurringPattern?: RecurringPatternDto;

  @ApiPropertyOptional({ description: 'Replacement employee ID' })
  @IsOptional()
  @IsString()
  replacementEmployeeId?: string;

  @ApiPropertyOptional({ description: 'Handover notes for replacement' })
  @IsOptional()
  @IsString()
  @Length(0, 2000)
  handoverNotes?: string;

  @ApiPropertyOptional({ description: 'Supporting document attachments' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  attachments?: string[];
}

export class UpdateLeaveRequestDto extends PartialType(CreateLeaveRequestDto) {}

export class ApproveLeaveRequestDto {
  @ApiPropertyOptional({ description: 'Approval comments' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comments?: string;
}

export class RejectLeaveRequestDto {
  @ApiProperty({ description: 'Reason for rejection' })
  @IsString()
  @IsNotEmpty()
  @Length(10, 1000)
  rejectionReason: string;
}

export class CancelLeaveRequestDto {
  @ApiPropertyOptional({ description: 'Reason for cancellation' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  reason?: string;
}

// Leave Balance DTOs
export class UpdateLeaveBalanceDto {
  @ApiProperty({ description: 'Employee ID', example: 'emp001' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: 'Year for balance', example: 2024 })
  @IsNumber()
  @Min(2020)
  @Max(2030)
  year: number;

  @ApiProperty({ description: 'Leave type', enum: LeaveType })
  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @ApiProperty({ description: 'Total allocation for the year', example: 20 })
  @IsNumber()
  @Min(0)
  @Max(365)
  totalAllocation: number;

  @ApiPropertyOptional({ description: 'Carried forward days', example: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  carriedForward?: number;

  @ApiPropertyOptional({ description: 'Maximum carry forward allowed', example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  maxCarryForward?: number;

  @ApiPropertyOptional({ description: 'Accrual rate per period', example: 1.67 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  accrualRate?: number;

  @ApiPropertyOptional({ description: 'Accrual period', enum: ['monthly', 'bi-weekly', 'weekly', 'annually'] })
  @IsOptional()
  @IsString()
  @IsIn(['monthly', 'bi-weekly', 'weekly', 'annually'])
  accrualPeriod?: string;

  @ApiPropertyOptional({ description: 'Is unlimited leave', example: false })
  @IsOptional()
  @IsBoolean()
  isUnlimited?: boolean;

  @ApiPropertyOptional({ description: 'Balance notes' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  notes?: string;
}

// Holiday Management DTOs
export class CreateHolidayDto {
  @ApiProperty({ description: 'Holiday name', example: 'Independence Day' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  name: string;

  @ApiProperty({ description: 'Holiday date', example: '2024-07-04' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  date: Date;

  @ApiProperty({ description: 'Holiday type', enum: HolidayType, example: HolidayType.FEDERAL })
  @IsEnum(HolidayType)
  type: HolidayType;

  @ApiPropertyOptional({ description: 'Holiday description' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  description?: string;

  @ApiPropertyOptional({ description: 'Is floating holiday', example: false })
  @IsOptional()
  @IsBoolean()
  isFloating?: boolean;

  @ApiPropertyOptional({ description: 'Applicable to all employees', example: true })
  @IsOptional()
  @IsBoolean()
  applicableToAllEmployees?: boolean;

  @ApiPropertyOptional({ description: 'Applicable departments' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableDepartments?: string[];

  @ApiPropertyOptional({ description: 'Applicable roles' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableRoles?: string[];

  @ApiPropertyOptional({ description: 'Country code', example: 'US' })
  @IsOptional()
  @IsString()
  @Length(2, 3)
  country?: string;

  @ApiPropertyOptional({ description: 'State code', example: 'CA' })
  @IsOptional()
  @IsString()
  @Length(2, 3)
  state?: string;

  @ApiPropertyOptional({ description: 'Observed date if different', example: '2024-07-05' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  observedDate?: Date;

  @ApiPropertyOptional({ description: 'Is recurring holiday', example: true })
  @IsOptional()
  @IsBoolean()
  isRecurring?: boolean;

  @ApiPropertyOptional({ description: 'Recurring rule (e.g., YEARLY)', example: 'YEARLY' })
  @IsOptional()
  @IsString()
  @Length(0, 100)
  recurringRule?: string;
}

export class UpdateHolidayDto extends PartialType(CreateHolidayDto) {}

// Leave Policy DTOs
export class CreateLeavePolicyDto {
  @ApiProperty({ description: 'Policy name', example: 'Standard Vacation Policy' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: 'Policy description' })
  @IsString()
  @IsNotEmpty()
  @Length(10, 1000)
  description: string;

  @ApiProperty({ description: 'Leave type', enum: LeaveType })
  @IsEnum(LeaveType)
  leaveType: LeaveType;

  @ApiProperty({ description: 'Applicable roles' })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  applicableRoles: string[];

  @ApiPropertyOptional({ description: 'Applicable departments' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicableDepartments?: string[];

  @ApiProperty({ description: 'Employment type', enum: ['full_time', 'part_time', 'contract', 'intern'] })
  @IsString()
  @IsIn(['full_time', 'part_time', 'contract', 'intern'])
  employmentType: string;

  @ApiProperty({ description: 'Minimum tenure in months', example: 3 })
  @IsNumber()
  @Min(0)
  @Max(120)
  minimumTenure: number;

  @ApiProperty({ description: 'Maximum consecutive days allowed', example: 15 })
  @IsNumber()
  @Min(1)
  @Max(365)
  maxConsecutiveDays: number;

  @ApiProperty({ description: 'Minimum advance notice in days', example: 14 })
  @IsNumber()
  @Min(0)
  @Max(365)
  minAdvanceNotice: number;

  @ApiProperty({ description: 'Maximum advance request in days', example: 365 })
  @IsNumber()
  @Min(1)
  @Max(730)
  maxAdvanceRequest: number;

  @ApiProperty({ description: 'Requires approval', example: true })
  @IsBoolean()
  requiresApproval: boolean;

  @ApiProperty({ description: 'Approval levels required', enum: ApprovalLevel, isArray: true })
  @IsArray()
  @IsEnum(ApprovalLevel, { each: true })
  approvalLevels: ApprovalLevel[];

  @ApiProperty({ description: 'Requires medical certificate', example: false })
  @IsBoolean()
  requiresMedicalCertificate: boolean;

  @ApiPropertyOptional({ description: 'Medical certificate threshold in days', example: 3 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(30)
  medicalCertificateThreshold?: number;

  @ApiProperty({ description: 'Allows carry forward', example: true })
  @IsBoolean()
  allowsCarryForward: boolean;

  @ApiPropertyOptional({ description: 'Maximum carry forward days', example: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(50)
  maxCarryForwardDays?: number;

  @ApiProperty({ description: 'Allows encashment', example: false })
  @IsBoolean()
  allowsEncashment: boolean;

  @ApiPropertyOptional({ description: 'Encashment rate', example: 1.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2)
  encashmentRate?: number;

  @ApiProperty({ description: 'Accrual enabled', example: true })
  @IsBoolean()
  accrualEnabled: boolean;

  @ApiPropertyOptional({ description: 'Accrual rate per month', example: 1.67 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  accrualRate?: number;

  @ApiPropertyOptional({ description: 'Accrual cap', example: 30 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  accrualCap?: number;

  @ApiPropertyOptional({ description: 'Blackout periods' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BlackoutPeriodDto)
  blackoutPeriods?: BlackoutPeriodDto[];

  @ApiProperty({ description: 'Holiday inclusion', enum: ['include', 'exclude', 'partial'] })
  @IsString()
  @IsIn(['include', 'exclude', 'partial'])
  holidayInclusion: string;

  @ApiProperty({ description: 'Weekend inclusion', enum: ['include', 'exclude'] })
  @IsString()
  @IsIn(['include', 'exclude'])
  weekendInclusion: string;

  @ApiProperty({ description: 'Policy effective from date', example: '2024-01-01' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  effectiveFrom: Date;

  @ApiPropertyOptional({ description: 'Policy effective to date', example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  effectiveTo?: Date;
}

export class UpdateLeavePolicyDto extends PartialType(CreateLeavePolicyDto) {}

// Query DTOs
export class LeaveRequestQueryDto {
  @ApiPropertyOptional({ description: 'Employee ID filter' })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ description: 'Department ID filter' })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Leave status filter', enum: LeaveStatus })
  @IsOptional()
  @IsEnum(LeaveStatus)
  status?: LeaveStatus;

  @ApiPropertyOptional({ description: 'Leave type filter', enum: LeaveType })
  @IsOptional()
  @IsEnum(LeaveType)
  leaveType?: LeaveType;

  @ApiPropertyOptional({ description: 'Start date filter', example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate?: Date;

  @ApiPropertyOptional({ description: 'End date filter', example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate?: Date;

  @ApiPropertyOptional({ description: 'Page limit', example: 50 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ description: 'Page offset', example: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  offset?: number;
}

export class LeaveCalendarQueryDto {
  @ApiProperty({ description: 'Calendar start date', example: '2024-01-01' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate: Date;

  @ApiProperty({ description: 'Calendar end date', example: '2024-12-31' })
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate: Date;

  @ApiPropertyOptional({ description: 'Department filter' })
  @IsOptional()
  @IsString()
  departmentId?: string;
}

export class LeaveBalanceQueryDto {
  @ApiProperty({ description: 'Employee ID', example: 'emp001' })
  @IsString()
  @IsNotEmpty()
  employeeId: string;

  @ApiPropertyOptional({ description: 'Year filter', example: 2024 })
  @IsOptional()
  @IsNumber()
  @Min(2020)
  @Max(2030)
  year?: number;
}

export class HolidayQueryDto {
  @ApiPropertyOptional({ description: 'Year filter', example: 2024 })
  @IsOptional()
  @IsNumber()
  @Min(2020)
  @Max(2030)
  year?: number;

  @ApiPropertyOptional({ description: 'Holiday type filter', enum: HolidayType })
  @IsOptional()
  @IsEnum(HolidayType)
  type?: HolidayType;

  @ApiPropertyOptional({ description: 'Country filter', example: 'US' })
  @IsOptional()
  @IsString()
  @Length(2, 3)
  country?: string;
}

export class LeavePolicyQueryDto {
  @ApiPropertyOptional({ description: 'Leave type filter', enum: LeaveType })
  @IsOptional()
  @IsEnum(LeaveType)
  leaveType?: LeaveType;

  @ApiPropertyOptional({ description: 'Employment type filter', enum: ['full_time', 'part_time', 'contract', 'intern'] })
  @IsOptional()
  @IsString()
  @IsIn(['full_time', 'part_time', 'contract', 'intern'])
  employmentType?: string;

  @ApiPropertyOptional({ description: 'Active policies only', example: true })
  @IsOptional()
  @IsBoolean()
  activeOnly?: boolean;
}

// Report DTOs
export class LeaveReportQueryDto {
  @ApiProperty({ description: 'Report type', enum: ['department', 'employee', 'type', 'period', 'balance'] })
  @IsString()
  @IsIn(['department', 'employee', 'type', 'period', 'balance'])
  reportType: string;

  @ApiPropertyOptional({ description: 'Employee ID for employee reports' })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ description: 'Department ID for department reports' })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Start date for period reports', example: '2024-01-01' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  startDate?: Date;

  @ApiPropertyOptional({ description: 'End date for period reports', example: '2024-12-31' })
  @IsOptional()
  @IsDateString()
  @Transform(({ value }) => new Date(value))
  endDate?: Date;

  @ApiPropertyOptional({ description: 'Leave type filter', enum: LeaveType })
  @IsOptional()
  @IsEnum(LeaveType)
  leaveType?: LeaveType;

  @ApiPropertyOptional({ description: 'Year for balance reports', example: 2024 })
  @IsOptional()
  @IsNumber()
  @Min(2020)
  @Max(2030)
  year?: number;

  @ApiPropertyOptional({ description: 'Include detailed breakdown', example: true })
  @IsOptional()
  @IsBoolean()
  includeDetails?: boolean;

  @ApiPropertyOptional({ description: 'Export format', enum: ['json', 'csv', 'pdf'] })
  @IsOptional()
  @IsString()
  @IsIn(['json', 'csv', 'pdf'])
  format?: string;
}

// Approval Workflow DTOs
export class CreateApprovalWorkflowDto {
  @ApiProperty({ description: 'Leave request ID' })
  @IsString()
  @IsNotEmpty()
  leaveRequestId: string;

  @ApiProperty({ description: 'Approval level', enum: ApprovalLevel })
  @IsEnum(ApprovalLevel)
  approvalLevel: ApprovalLevel;

  @ApiProperty({ description: 'Approver ID' })
  @IsString()
  @IsNotEmpty()
  approverId: string;

  @ApiProperty({ description: 'Approver name' })
  @IsString()
  @IsNotEmpty()
  approverName: string;

  @ApiProperty({ description: 'Approver email' })
  @IsEmail()
  approverEmail: string;

  @ApiPropertyOptional({ description: 'Is this approval required', example: true })
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @ApiPropertyOptional({ description: 'Approval order', example: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  order?: number;

  @ApiPropertyOptional({ description: 'Auto approval enabled', example: false })
  @IsOptional()
  @IsBoolean()
  autoApproval?: boolean;

  @ApiPropertyOptional({ description: 'Timeout in hours', example: 48 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(168)
  timeoutHours?: number;
}

export class ProcessApprovalDto {
  @ApiProperty({ description: 'Approval action', enum: ['approve', 'reject', 'delegate', 'escalate'] })
  @IsString()
  @IsIn(['approve', 'reject', 'delegate', 'escalate'])
  action: string;

  @ApiPropertyOptional({ description: 'Comments for the action' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comments?: string;

  @ApiPropertyOptional({ description: 'Delegate to user ID (for delegate action)' })
  @IsOptional()
  @IsString()
  delegatedTo?: string;

  @ApiPropertyOptional({ description: 'Escalate to user ID (for escalate action)' })
  @IsOptional()
  @IsString()
  escalatedTo?: string;

  @ApiPropertyOptional({ description: 'Escalation reason (for escalate action)' })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  escalationReason?: string;
}

// Bulk Operation DTOs
export class BulkLeaveRequestDto {
  @ApiProperty({ description: 'Employee IDs for bulk leave request' })
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(100)
  @IsString({ each: true })
  employeeIds: string[];

  @ApiProperty({ description: 'Leave request template' })
  @ValidateNested()
  @Type(() => CreateLeaveRequestDto)
  leaveRequestTemplate: Omit<CreateLeaveRequestDto, 'employeeId' | 'employeeName' | 'employeeEmail'>;
}

export class BulkApprovalDto {
  @ApiProperty({ description: 'Leave request IDs for bulk approval' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @IsString({ each: true })
  leaveRequestIds: string[];

  @ApiProperty({ description: 'Approval action', enum: ['approve', 'reject'] })
  @IsString()
  @IsIn(['approve', 'reject'])
  action: string;

  @ApiPropertyOptional({ description: 'Comments for bulk action' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comments?: string;

  @ApiPropertyOptional({ description: 'Rejection reason (for reject action)' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  rejectionReason?: string;
}

// System Configuration DTOs
export class LeaveSystemConfigDto {
  @ApiProperty({ description: 'Default vacation days per year', example: 20 })
  @IsNumber()
  @Min(0)
  @Max(50)
  defaultVacationDays: number;

  @ApiProperty({ description: 'Default sick days per year', example: 12 })
  @IsNumber()
  @Min(0)
  @Max(30)
  defaultSickDays: number;

  @ApiProperty({ description: 'Maximum advance booking days', example: 365 })
  @IsNumber()
  @Min(30)
  @Max(730)
  maxAdvanceBookingDays: number;

  @ApiProperty({ description: 'Minimum advance notice hours', example: 24 })
  @IsNumber()
  @Min(1)
  @Max(168)
  minAdvanceNoticeHours: number;

  @ApiProperty({ description: 'Auto-approve sick leave under X days', example: 2 })
  @IsNumber()
  @Min(0)
  @Max(7)
  autoApproveSickDaysThreshold: number;

  @ApiProperty({ description: 'Email notifications enabled', example: true })
  @IsBoolean()
  emailNotificationsEnabled: boolean;

  @ApiProperty({ description: 'SMS notifications enabled', example: false })
  @IsBoolean()
  smsNotificationsEnabled: boolean;

  @ApiProperty({ description: 'Working days per week', example: 5 })
  @IsNumber()
  @Min(1)
  @Max(7)
  workingDaysPerWeek: number;

  @ApiProperty({ description: 'Working hours per day', example: 8 })
  @IsNumber()
  @Min(1)
  @Max(24)
  workingHoursPerDay: number;
}

// Response DTOs for complex operations
export class LeaveRequestResponseDto {
  @ApiProperty({ description: 'Leave request ID' })
  id: string;

  @ApiProperty({ description: 'Request status', enum: LeaveStatus })
  status: LeaveStatus;

  @ApiProperty({ description: 'Employee details' })
  employee: {
    id: string;
    name: string;
    email: string;
    department: string;
  };

  @ApiProperty({ description: 'Leave details' })
  leave: {
    type: LeaveType;
    startDate: Date;
    endDate: Date;
    totalDays: number;
    businessDays: number;
    reason: string;
  };

  @ApiProperty({ description: 'Approval workflow status' })
  approvalWorkflow?: {
    currentLevel: string;
    approvers: string[];
    completedApprovals: number;
    pendingApprovals: number;
  };

  @ApiProperty({ description: 'Request timestamps' })
  timestamps: {
    requestedAt: Date;
    approvedAt?: Date;
    rejectedAt?: Date;
  };
}

export class LeaveBalanceResponseDto {
  @ApiProperty({ description: 'Employee ID' })
  employeeId: string;

  @ApiProperty({ description: 'Balance year' })
  year: number;

  @ApiProperty({ description: 'Leave balances by type' })
  balances: {
    type: LeaveType;
    totalAllocation: number;
    usedDays: number;
    pendingDays: number;
    remainingDays: number;
    carriedForward: number;
    expiringDays?: number;
    expiryDate?: Date;
  }[];

  @ApiProperty({ description: 'Balance summary' })
  summary: {
    totalAllocated: number;
    totalUsed: number;
    totalRemaining: number;
    utilizationRate: number;
  };
}