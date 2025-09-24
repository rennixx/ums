import { Injectable, Logger, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';

// ============================================================================
// INTERFACES AND TYPES
// ============================================================================

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  EARLY_DEPARTURE = 'early_departure',
  PARTIAL_DAY = 'partial_day',
  HOLIDAY = 'holiday',
  SICK_LEAVE = 'sick_leave',
  VACATION = 'vacation',
  PERSONAL_LEAVE = 'personal_leave',
  JURY_DUTY = 'jury_duty',
  BEREAVEMENT = 'bereavement',
  UNPAID_LEAVE = 'unpaid_leave'
}

export enum TimeEntryType {
  CLOCK_IN = 'clock_in',
  CLOCK_OUT = 'clock_out',
  BREAK_START = 'break_start',
  BREAK_END = 'break_end',
  LUNCH_START = 'lunch_start',
  LUNCH_END = 'lunch_end',
  ADJUSTMENT = 'adjustment'
}

export enum ShiftStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  NO_SHOW = 'no_show',
  CANCELLED = 'cancelled',
  MODIFIED = 'modified'
}

export enum OvertimeType {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  HOLIDAY = 'holiday',
  DOUBLE_TIME = 'double_time'
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled'
}

export interface TimeEntry {
  id: string;
  employeeId: string;
  entryType: TimeEntryType;
  timestamp: Date;
  location?: GeoLocation;
  device?: DeviceInfo;
  notes?: string;
  isManualEntry: boolean;
  enteredBy: string;
  approvalStatus: ApprovalStatus;
  approvedBy?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  workDate: Date;
  status: AttendanceStatus;
  scheduledStartTime?: Date;
  scheduledEndTime?: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
  totalScheduledHours: number;
  totalWorkedHours: number;
  regularHours: number;
  overtimeHours: number;
  breakTime: number;
  lunchTime: number;
  tardyMinutes: number;
  earlyDepartureMinutes: number;
  timeEntries: TimeEntry[];
  exceptions: AttendanceException[];
  approvalStatus: ApprovalStatus;
  approvedBy?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkSchedule {
  id: string;
  employeeId: string;
  scheduleType: ScheduleType;
  effectiveDate: Date;
  expirationDate?: Date;
  standardWorkHours: number;
  workDays: WorkDay[];
  timeZone: string;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkDay {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  isWorkingDay: boolean;
  startTime?: string; // HH:MM format
  endTime?: string; // HH:MM format
  scheduledHours: number;
  breakDuration: number;
  lunchDuration: number;
}

export enum ScheduleType {
  STANDARD = 'standard',
  FLEXIBLE = 'flexible',
  SHIFT = 'shift',
  COMPRESSED = 'compressed',
  REMOTE = 'remote',
  HYBRID = 'hybrid'
}

export interface AttendanceException {
  id: string;
  type: ExceptionType;
  severity: ExceptionSeverity;
  description: string;
  recommendedAction: string;
  isResolved: boolean;
  resolvedBy?: string;
  resolvedAt?: Date;
  notes?: string;
}

export enum ExceptionType {
  TARDINESS = 'tardiness',
  EARLY_DEPARTURE = 'early_departure',
  EXCESSIVE_BREAK = 'excessive_break',
  MISSED_PUNCH = 'missed_punch',
  DUPLICATE_PUNCH = 'duplicate_punch',
  OVERTIME_VIOLATION = 'overtime_violation',
  SCHEDULE_CONFLICT = 'schedule_conflict',
  UNAUTHORIZED_OVERTIME = 'unauthorized_overtime'
}

export enum ExceptionSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface OvertimeRecord {
  id: string;
  employeeId: string;
  workDate: Date;
  overtimeType: OvertimeType;
  scheduledOvertimeHours: number;
  actualOvertimeHours: number;
  overtimeRate: number;
  isPreApproved: boolean;
  approvalStatus: ApprovalStatus;
  approvedBy?: string;
  approvedAt?: Date;
  reason: string;
  costCenter?: string;
  projectCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  address?: string;
}

export interface DeviceInfo {
  deviceId: string;
  deviceType: 'mobile' | 'web' | 'kiosk' | 'biometric';
  platform: string;
  ipAddress: string;
  userAgent?: string;
}

export interface AttendancePolicy {
  id: string;
  name: string;
  description: string;
  gracePeriodMinutes: number;
  tardyThresholdMinutes: number;
  maxDailyHours: number;
  maxWeeklyHours: number;
  overtimeThreshold: number;
  requiredBreakDuration: number;
  maxBreakDuration: number;
  geofenceRequired: boolean;
  geofenceRadius?: number;
  deviceRestrictions: string[];
  isActive: boolean;
  effectiveDate: Date;
  expirationDate?: Date;
  applicableRoles: string[];
  applicableDepartments: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimesheetPeriod {
  id: string;
  employeeId: string;
  periodStart: Date;
  periodEnd: Date;
  totalScheduledHours: number;
  totalWorkedHours: number;
  totalRegularHours: number;
  totalOvertimeHours: number;
  totalPaidTimeOff: number;
  attendanceRecords: AttendanceRecord[];
  overtimeRecords: OvertimeRecord[];
  adjustments: TimeAdjustment[];
  status: TimesheetStatus;
  submittedAt?: Date;
  approvedBy?: string;
  approvedAt?: Date;
  payrollProcessed: boolean;
  payrollProcessedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeAdjustment {
  id: string;
  type: AdjustmentType;
  hours: number;
  rate?: number;
  reason: string;
  approvalRequired: boolean;
  approvedBy?: string;
  approvedAt?: Date;
  effectiveDate: Date;
  createdBy: string;
  createdAt: Date;
}

export enum AdjustmentType {
  TIME_CORRECTION = 'time_correction',
  SICK_TIME = 'sick_time',
  VACATION_TIME = 'vacation_time',
  PERSONAL_TIME = 'personal_time',
  HOLIDAY_PAY = 'holiday_pay',
  COMP_TIME = 'comp_time',
  BEREAVEMENT = 'bereavement',
  JURY_DUTY = 'jury_duty'
}

export enum TimesheetStatus {
  DRAFT = 'draft',
  SUBMITTED = 'submitted',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PROCESSED = 'processed'
}

export interface AttendanceReport {
  reportId: string;
  reportType: ReportType;
  parameters: ReportParameters;
  generatedAt: Date;
  generatedBy: string;
  data: any;
  summary: ReportSummary;
}

export enum ReportType {
  DAILY_ATTENDANCE = 'daily_attendance',
  WEEKLY_SUMMARY = 'weekly_summary',
  MONTHLY_SUMMARY = 'monthly_summary',
  OVERTIME_REPORT = 'overtime_report',
  EXCEPTION_REPORT = 'exception_report',
  TARDINESS_REPORT = 'tardiness_report',
  ABSENTEEISM_REPORT = 'absenteeism_report',
  PRODUCTIVITY_REPORT = 'productivity_report'
}

export interface ReportParameters {
  dateRange: {
    startDate: Date;
    endDate: Date;
  };
  employeeIds?: string[];
  departments?: string[];
  locations?: string[];
  includeExceptions?: boolean;
  includeOvertimeBreakdown?: boolean;
  groupBy?: 'employee' | 'department' | 'location';
}

export interface ReportSummary {
  totalEmployees: number;
  totalWorkingDays: number;
  totalScheduledHours: number;
  totalWorkedHours: number;
  totalOvertimeHours: number;
  attendanceRate: number;
  tardyIncidents: number;
  exceptionsCount: number;
}

// ============================================================================
// SERVICE IMPLEMENTATION
// ============================================================================

@Injectable()
export class TimeAttendanceService {
  private readonly logger = new Logger(TimeAttendanceService.name);
  
  // In-memory storage for demo purposes
  private timeEntries: Map<string, TimeEntry> = new Map();
  private attendanceRecords: Map<string, AttendanceRecord> = new Map();
  private workSchedules: Map<string, WorkSchedule> = new Map();
  private overtimeRecords: Map<string, OvertimeRecord> = new Map();
  private attendancePolicies: Map<string, AttendancePolicy> = new Map();
  private timesheetPeriods: Map<string, TimesheetPeriod> = new Map();

  constructor() {
    this.initializeDefaultData();
  }

  // ============================================================================
  // TIME ENTRY MANAGEMENT
  // ============================================================================

  async clockIn(clockInData: {
    employeeId: string;
    timestamp?: Date;
    location?: GeoLocation;
    device?: DeviceInfo;
    notes?: string;
  }): Promise<TimeEntry> {
    try {
      const timestamp = clockInData.timestamp || new Date();
      
      // Check if employee is already clocked in
      const existingEntry = await this.getActiveTimeEntry(clockInData.employeeId);
      if (existingEntry && existingEntry.entryType === TimeEntryType.CLOCK_IN) {
        throw new BadRequestException('Employee is already clocked in');
      }

      const timeEntry: TimeEntry = {
        id: this.generateId('entry'),
        employeeId: clockInData.employeeId,
        entryType: TimeEntryType.CLOCK_IN,
        timestamp,
        location: clockInData.location,
        device: clockInData.device,
        notes: clockInData.notes,
        isManualEntry: false,
        enteredBy: clockInData.employeeId,
        approvalStatus: ApprovalStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveTimeEntry(timeEntry);
      await this.updateAttendanceRecord(clockInData.employeeId, timestamp);

      this.logger.log(`Employee ${clockInData.employeeId} clocked in at ${timestamp.toISOString()}`);
      return timeEntry;
    } catch (error) {
      throw new BadRequestException(`Failed to clock in: ${error.message}`);
    }
  }

  async clockOut(clockOutData: {
    employeeId: string;
    timestamp?: Date;
    location?: GeoLocation;
    device?: DeviceInfo;
    notes?: string;
  }): Promise<TimeEntry> {
    try {
      const timestamp = clockOutData.timestamp || new Date();
      
      // Check if employee is clocked in
      const activeEntry = await this.getActiveTimeEntry(clockOutData.employeeId);
      if (!activeEntry || activeEntry.entryType !== TimeEntryType.CLOCK_IN) {
        throw new BadRequestException('Employee is not currently clocked in');
      }

      const timeEntry: TimeEntry = {
        id: this.generateId('entry'),
        employeeId: clockOutData.employeeId,
        entryType: TimeEntryType.CLOCK_OUT,
        timestamp,
        location: clockOutData.location,
        device: clockOutData.device,
        notes: clockOutData.notes,
        isManualEntry: false,
        enteredBy: clockOutData.employeeId,
        approvalStatus: ApprovalStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveTimeEntry(timeEntry);
      await this.updateAttendanceRecord(clockOutData.employeeId, timestamp);
      await this.calculateWorkingHours(clockOutData.employeeId, timestamp);

      this.logger.log(`Employee ${clockOutData.employeeId} clocked out at ${timestamp.toISOString()}`);
      return timeEntry;
    } catch (error) {
      throw new BadRequestException(`Failed to clock out: ${error.message}`);
    }
  }

  async recordBreak(breakData: {
    employeeId: string;
    breakType: 'start' | 'end';
    timestamp?: Date;
    isLunch?: boolean;
    notes?: string;
  }): Promise<TimeEntry> {
    try {
      const timestamp = breakData.timestamp || new Date();
      const entryType = breakData.isLunch 
        ? (breakData.breakType === 'start' ? TimeEntryType.LUNCH_START : TimeEntryType.LUNCH_END)
        : (breakData.breakType === 'start' ? TimeEntryType.BREAK_START : TimeEntryType.BREAK_END);

      const timeEntry: TimeEntry = {
        id: this.generateId('entry'),
        employeeId: breakData.employeeId,
        entryType,
        timestamp,
        notes: breakData.notes,
        isManualEntry: false,
        enteredBy: breakData.employeeId,
        approvalStatus: ApprovalStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveTimeEntry(timeEntry);
      
      this.logger.log(`Employee ${breakData.employeeId} ${breakData.breakType} ${breakData.isLunch ? 'lunch' : 'break'} at ${timestamp.toISOString()}`);
      return timeEntry;
    } catch (error) {
      throw new BadRequestException(`Failed to record break: ${error.message}`);
    }
  }

  async createManualTimeEntry(entryData: {
    employeeId: string;
    entryType: TimeEntryType;
    timestamp: Date;
    reason: string;
    enteredBy: string;
    requiresApproval?: boolean;
  }): Promise<TimeEntry> {
    try {
      const timeEntry: TimeEntry = {
        id: this.generateId('entry'),
        employeeId: entryData.employeeId,
        entryType: entryData.entryType,
        timestamp: entryData.timestamp,
        notes: entryData.reason,
        isManualEntry: true,
        enteredBy: entryData.enteredBy,
        approvalStatus: entryData.requiresApproval ? ApprovalStatus.PENDING : ApprovalStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveTimeEntry(timeEntry);
      
      this.logger.log(`Manual time entry created for employee ${entryData.employeeId}: ${entryData.entryType}`);
      return timeEntry;
    } catch (error) {
      throw new BadRequestException(`Failed to create manual time entry: ${error.message}`);
    }
  }

  // ============================================================================
  // ATTENDANCE MANAGEMENT
  // ============================================================================

  async getAttendanceRecord(employeeId: string, date: Date): Promise<AttendanceRecord | null> {
    const dateKey = this.getDateKey(date);
    const recordId = `${employeeId}_${dateKey}`;
    return this.attendanceRecords.get(recordId) || null;
  }

  async updateAttendanceRecord(employeeId: string, timestamp: Date): Promise<AttendanceRecord> {
    const workDate = this.getWorkDate(timestamp);
    const dateKey = this.getDateKey(workDate);
    const recordId = `${employeeId}_${dateKey}`;
    
    let record = this.attendanceRecords.get(recordId);
    
    if (!record) {
      record = {
        id: recordId,
        employeeId,
        workDate,
        status: AttendanceStatus.PRESENT,
        totalScheduledHours: 8, // Default
        totalWorkedHours: 0,
        regularHours: 0,
        overtimeHours: 0,
        breakTime: 0,
        lunchTime: 0,
        tardyMinutes: 0,
        earlyDepartureMinutes: 0,
        timeEntries: [],
        exceptions: [],
        approvalStatus: ApprovalStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    }

    // Get all time entries for this date
    const timeEntries = await this.getTimeEntriesForDate(employeeId, workDate);
    record.timeEntries = timeEntries;
    
    // Calculate attendance metrics
    await this.calculateAttendanceMetrics(record);
    
    record.updatedAt = new Date();
    this.attendanceRecords.set(recordId, record);
    
    return record;
  }

  async calculateAttendanceMetrics(record: AttendanceRecord): Promise<void> {
    const timeEntries = record.timeEntries.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    let totalWorked = 0;
    let breakTime = 0;
    let lunchTime = 0;
    let clockInTime: Date | null = null;
    let clockOutTime: Date | null = null;
    
    for (let i = 0; i < timeEntries.length; i++) {
      const entry = timeEntries[i];
      
      switch (entry.entryType) {
        case TimeEntryType.CLOCK_IN:
          clockInTime = entry.timestamp;
          if (!record.actualStartTime) {
            record.actualStartTime = entry.timestamp;
          }
          break;
          
        case TimeEntryType.CLOCK_OUT:
          clockOutTime = entry.timestamp;
          record.actualEndTime = entry.timestamp;
          break;
          
        case TimeEntryType.BREAK_START:
        case TimeEntryType.LUNCH_START:
          // Find corresponding end entry
          const endType = entry.entryType === TimeEntryType.BREAK_START 
            ? TimeEntryType.BREAK_END 
            : TimeEntryType.LUNCH_END;
          const endEntry = timeEntries.find((e, idx) => 
            idx > i && e.entryType === endType
          );
          
          if (endEntry) {
            const duration = (endEntry.timestamp.getTime() - entry.timestamp.getTime()) / (1000 * 60);
            if (entry.entryType === TimeEntryType.LUNCH_START) {
              lunchTime += duration;
            } else {
              breakTime += duration;
            }
          }
          break;
      }
    }
    
    // Calculate total worked hours
    if (clockInTime && clockOutTime) {
      const totalMinutes = (clockOutTime.getTime() - clockInTime.getTime()) / (1000 * 60);
      totalWorked = (totalMinutes - breakTime - lunchTime) / 60;
    }
    
    record.totalWorkedHours = Math.max(0, totalWorked);
    record.breakTime = breakTime;
    record.lunchTime = lunchTime;
    
    // Calculate regular and overtime hours
    const regularThreshold = 8; // Standard 8-hour day
    record.regularHours = Math.min(record.totalWorkedHours, regularThreshold);
    record.overtimeHours = Math.max(0, record.totalWorkedHours - regularThreshold);
    
    // Calculate tardiness and early departure
    if (record.scheduledStartTime && record.actualStartTime) {
      const tardyMs = record.actualStartTime.getTime() - record.scheduledStartTime.getTime();
      record.tardyMinutes = Math.max(0, tardyMs / (1000 * 60));
    }
    
    if (record.scheduledEndTime && record.actualEndTime) {
      const earlyMs = record.scheduledEndTime.getTime() - record.actualEndTime.getTime();
      record.earlyDepartureMinutes = Math.max(0, earlyMs / (1000 * 60));
    }
    
    // Detect attendance exceptions
    await this.detectAttendanceExceptions(record);
  }

  async detectAttendanceExceptions(record: AttendanceRecord): Promise<void> {
    record.exceptions = [];
    
    // Tardiness exception
    if (record.tardyMinutes > 15) {
      record.exceptions.push({
        id: this.generateId('exception'),
        type: ExceptionType.TARDINESS,
        severity: record.tardyMinutes > 30 ? ExceptionSeverity.HIGH : ExceptionSeverity.MEDIUM,
        description: `Employee was ${Math.round(record.tardyMinutes)} minutes late`,
        recommendedAction: 'Review attendance policy with employee',
        isResolved: false
      });
    }
    
    // Early departure exception
    if (record.earlyDepartureMinutes > 15) {
      record.exceptions.push({
        id: this.generateId('exception'),
        type: ExceptionType.EARLY_DEPARTURE,
        severity: record.earlyDepartureMinutes > 30 ? ExceptionSeverity.HIGH : ExceptionSeverity.MEDIUM,
        description: `Employee left ${Math.round(record.earlyDepartureMinutes)} minutes early`,
        recommendedAction: 'Verify reason for early departure',
        isResolved: false
      });
    }
    
    // Excessive break time
    const totalBreakTime = record.breakTime + record.lunchTime;
    if (totalBreakTime > 90) { // More than 1.5 hours total break time
      record.exceptions.push({
        id: this.generateId('exception'),
        type: ExceptionType.EXCESSIVE_BREAK,
        severity: ExceptionSeverity.MEDIUM,
        description: `Total break time of ${Math.round(totalBreakTime)} minutes exceeds policy`,
        recommendedAction: 'Review break policy compliance',
        isResolved: false
      });
    }
    
    // Overtime violation
    if (record.overtimeHours > 2) {
      record.exceptions.push({
        id: this.generateId('exception'),
        type: ExceptionType.OVERTIME_VIOLATION,
        severity: ExceptionSeverity.HIGH,
        description: `${record.overtimeHours.toFixed(2)} hours of overtime worked`,
        recommendedAction: 'Verify overtime was pre-approved',
        isResolved: false
      });
    }
  }

  // ============================================================================
  // SCHEDULE MANAGEMENT
  // ============================================================================

  async createWorkSchedule(scheduleData: {
    employeeId: string;
    scheduleType: ScheduleType;
    effectiveDate: Date;
    standardWorkHours: number;
    workDays: WorkDay[];
    timeZone: string;
    createdBy: string;
  }): Promise<WorkSchedule> {
    try {
      const schedule: WorkSchedule = {
        id: this.generateId('schedule'),
        employeeId: scheduleData.employeeId,
        scheduleType: scheduleData.scheduleType,
        effectiveDate: scheduleData.effectiveDate,
        standardWorkHours: scheduleData.standardWorkHours,
        workDays: scheduleData.workDays,
        timeZone: scheduleData.timeZone,
        isActive: true,
        createdBy: scheduleData.createdBy,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveWorkSchedule(schedule);
      
      this.logger.log(`Work schedule created for employee ${scheduleData.employeeId}`);
      return schedule;
    } catch (error) {
      throw new BadRequestException(`Failed to create work schedule: ${error.message}`);
    }
  }

  async getEmployeeSchedule(employeeId: string, date?: Date): Promise<WorkSchedule | null> {
    const schedules = Array.from(this.workSchedules.values())
      .filter(s => s.employeeId === employeeId && s.isActive)
      .sort((a, b) => b.effectiveDate.getTime() - a.effectiveDate.getTime());
    
    if (date) {
      return schedules.find(s => 
        s.effectiveDate <= date && 
        (!s.expirationDate || s.expirationDate >= date)
      ) || null;
    }
    
    return schedules[0] || null;
  }

  // ============================================================================
  // OVERTIME MANAGEMENT
  // ============================================================================

  async recordOvertime(overtimeData: {
    employeeId: string;
    workDate: Date;
    overtimeType: OvertimeType;
    plannedHours: number;
    reason: string;
    isPreApproved: boolean;
    approvedBy?: string;
    costCenter?: string;
    projectCode?: string;
  }): Promise<OvertimeRecord> {
    try {
      const overtimeRecord: OvertimeRecord = {
        id: this.generateId('overtime'),
        employeeId: overtimeData.employeeId,
        workDate: overtimeData.workDate,
        overtimeType: overtimeData.overtimeType,
        scheduledOvertimeHours: overtimeData.plannedHours,
        actualOvertimeHours: 0, // Will be calculated from time entries
        overtimeRate: await this.getOvertimeRate(overtimeData.employeeId, overtimeData.overtimeType),
        isPreApproved: overtimeData.isPreApproved,
        approvalStatus: overtimeData.isPreApproved ? ApprovalStatus.APPROVED : ApprovalStatus.PENDING,
        approvedBy: overtimeData.approvedBy,
        approvedAt: overtimeData.isPreApproved ? new Date() : undefined,
        reason: overtimeData.reason,
        costCenter: overtimeData.costCenter,
        projectCode: overtimeData.projectCode,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.saveOvertimeRecord(overtimeRecord);
      
      this.logger.log(`Overtime recorded for employee ${overtimeData.employeeId}: ${overtimeData.plannedHours} hours`);
      return overtimeRecord;
    } catch (error) {
      throw new BadRequestException(`Failed to record overtime: ${error.message}`);
    }
  }

  // ============================================================================
  // TIMESHEET MANAGEMENT
  // ============================================================================

  async generateTimesheet(employeeId: string, periodStart: Date, periodEnd: Date): Promise<TimesheetPeriod> {
    try {
      const timesheetId = this.generateId('timesheet');
      
      // Get all attendance records for the period
      const attendanceRecords = await this.getAttendanceRecordsForPeriod(employeeId, periodStart, periodEnd);
      
      // Get overtime records for the period
      const overtimeRecords = await this.getOvertimeRecordsForPeriod(employeeId, periodStart, periodEnd);
      
      // Calculate totals
      const totalScheduledHours = attendanceRecords.reduce((sum, record) => sum + record.totalScheduledHours, 0);
      const totalWorkedHours = attendanceRecords.reduce((sum, record) => sum + record.totalWorkedHours, 0);
      const totalRegularHours = attendanceRecords.reduce((sum, record) => sum + record.regularHours, 0);
      const totalOvertimeHours = attendanceRecords.reduce((sum, record) => sum + record.overtimeHours, 0);
      
      const timesheet: TimesheetPeriod = {
        id: timesheetId,
        employeeId,
        periodStart,
        periodEnd,
        totalScheduledHours,
        totalWorkedHours,
        totalRegularHours,
        totalOvertimeHours,
        totalPaidTimeOff: 0, // To be calculated from leave records
        attendanceRecords,
        overtimeRecords,
        adjustments: [],
        status: TimesheetStatus.DRAFT,
        payrollProcessed: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      this.timesheetPeriods.set(timesheetId, timesheet);
      
      this.logger.log(`Timesheet generated for employee ${employeeId}: ${periodStart.toISOString()} to ${periodEnd.toISOString()}`);
      return timesheet;
    } catch (error) {
      throw new BadRequestException(`Failed to generate timesheet: ${error.message}`);
    }
  }

  async submitTimesheet(timesheetId: string, submittedBy: string): Promise<TimesheetPeriod> {
    const timesheet = this.timesheetPeriods.get(timesheetId);
    if (!timesheet) {
      throw new NotFoundException('Timesheet not found');
    }
    
    if (timesheet.status !== TimesheetStatus.DRAFT) {
      throw new BadRequestException('Timesheet has already been submitted');
    }
    
    timesheet.status = TimesheetStatus.SUBMITTED;
    timesheet.submittedAt = new Date();
    timesheet.updatedAt = new Date();
    
    this.timesheetPeriods.set(timesheetId, timesheet);
    
    this.logger.log(`Timesheet ${timesheetId} submitted by ${submittedBy}`);
    return timesheet;
  }

  // ============================================================================
  // REPORTING
  // ============================================================================

  async generateAttendanceReport(reportData: {
    reportType: ReportType;
    parameters: ReportParameters;
    generatedBy: string;
  }): Promise<AttendanceReport> {
    try {
      const reportId = this.generateId('report');
      
      let data: any = {};
      let summary: ReportSummary;
      
      switch (reportData.reportType) {
        case ReportType.DAILY_ATTENDANCE:
          data = await this.generateDailyAttendanceData(reportData.parameters);
          break;
        case ReportType.WEEKLY_SUMMARY:
          data = await this.generateWeeklySummaryData(reportData.parameters);
          break;
        case ReportType.OVERTIME_REPORT:
          data = await this.generateOvertimeReportData(reportData.parameters);
          break;
        case ReportType.EXCEPTION_REPORT:
          data = await this.generateExceptionReportData(reportData.parameters);
          break;
        default:
          throw new BadRequestException('Unsupported report type');
      }
      
      summary = await this.calculateReportSummary(data, reportData.parameters);
      
      const report: AttendanceReport = {
        reportId,
        reportType: reportData.reportType,
        parameters: reportData.parameters,
        generatedAt: new Date(),
        generatedBy: reportData.generatedBy,
        data,
        summary
      };
      
      this.logger.log(`Attendance report generated: ${reportData.reportType} by ${reportData.generatedBy}`);
      return report;
    } catch (error) {
      throw new BadRequestException(`Failed to generate report: ${error.message}`);
    }
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private async saveTimeEntry(entry: TimeEntry): Promise<void> {
    this.timeEntries.set(entry.id, entry);
  }

  private async saveWorkSchedule(schedule: WorkSchedule): Promise<void> {
    this.workSchedules.set(schedule.id, schedule);
  }

  private async saveOvertimeRecord(record: OvertimeRecord): Promise<void> {
    this.overtimeRecords.set(record.id, record);
  }

  private async getActiveTimeEntry(employeeId: string): Promise<TimeEntry | null> {
    const entries = Array.from(this.timeEntries.values())
      .filter(entry => entry.employeeId === employeeId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    
    return entries[0] || null;
  }

  private async getTimeEntriesForDate(employeeId: string, date: Date): Promise<TimeEntry[]> {
    const dateKey = this.getDateKey(date);
    return Array.from(this.timeEntries.values())
      .filter(entry => 
        entry.employeeId === employeeId && 
        this.getDateKey(entry.timestamp) === dateKey
      )
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  private async getAttendanceRecordsForPeriod(employeeId: string, startDate: Date, endDate: Date): Promise<AttendanceRecord[]> {
    return Array.from(this.attendanceRecords.values())
      .filter(record => 
        record.employeeId === employeeId &&
        record.workDate >= startDate &&
        record.workDate <= endDate
      )
      .sort((a, b) => a.workDate.getTime() - b.workDate.getTime());
  }

  private async getOvertimeRecordsForPeriod(employeeId: string, startDate: Date, endDate: Date): Promise<OvertimeRecord[]> {
    return Array.from(this.overtimeRecords.values())
      .filter(record => 
        record.employeeId === employeeId &&
        record.workDate >= startDate &&
        record.workDate <= endDate
      )
      .sort((a, b) => a.workDate.getTime() - b.workDate.getTime());
  }

  private async calculateWorkingHours(employeeId: string, timestamp: Date): Promise<void> {
    await this.updateAttendanceRecord(employeeId, timestamp);
  }

  private async getOvertimeRate(employeeId: string, overtimeType: OvertimeType): Promise<number> {
    // Default overtime rates (would normally come from employee/policy data)
    switch (overtimeType) {
      case OvertimeType.DAILY:
      case OvertimeType.WEEKLY:
        return 1.5; // Time and a half
      case OvertimeType.HOLIDAY:
      case OvertimeType.DOUBLE_TIME:
        return 2.0; // Double time
      default:
        return 1.5;
    }
  }

  private async generateDailyAttendanceData(parameters: ReportParameters): Promise<any> {
    // Mock implementation - would query actual data
    return {
      employees: [
        {
          employeeId: 'emp001',
          name: 'John Doe',
          date: parameters.dateRange.startDate,
          status: AttendanceStatus.PRESENT,
          clockIn: '09:00:00',
          clockOut: '17:30:00',
          totalHours: 8.5,
          overtimeHours: 0.5
        }
      ]
    };
  }

  private async generateWeeklySummaryData(parameters: ReportParameters): Promise<any> {
    // Mock implementation
    return {
      summary: {
        totalEmployees: 100,
        averageHoursWorked: 40.2,
        totalOvertimeHours: 25.5,
        attendanceRate: 95.2
      }
    };
  }

  private async generateOvertimeReportData(parameters: ReportParameters): Promise<any> {
    // Mock implementation
    return {
      overtimeRecords: [
        {
          employeeId: 'emp001',
          date: parameters.dateRange.startDate,
          hours: 2.5,
          rate: 1.5,
          reason: 'Project deadline'
        }
      ]
    };
  }

  private async generateExceptionReportData(parameters: ReportParameters): Promise<any> {
    // Mock implementation
    return {
      exceptions: [
        {
          employeeId: 'emp002',
          date: parameters.dateRange.startDate,
          type: ExceptionType.TARDINESS,
          description: 'Late by 20 minutes'
        }
      ]
    };
  }

  private async calculateReportSummary(data: any, parameters: ReportParameters): Promise<ReportSummary> {
    // Mock implementation - would calculate from actual data
    return {
      totalEmployees: parameters.employeeIds?.length || 100,
      totalWorkingDays: this.getWorkingDaysBetween(parameters.dateRange.startDate, parameters.dateRange.endDate),
      totalScheduledHours: 800,
      totalWorkedHours: 790,
      totalOvertimeHours: 25,
      attendanceRate: 95.2,
      tardyIncidents: 3,
      exceptionsCount: 5
    };
  }

  private getWorkDate(timestamp: Date): Date {
    const date = new Date(timestamp);
    date.setHours(0, 0, 0, 0);
    return date;
  }

  private getDateKey(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private getWorkingDaysBetween(startDate: Date, endDate: Date): number {
    let workingDays = 0;
    const current = new Date(startDate);
    
    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday or Saturday
        workingDays++;
      }
      current.setDate(current.getDate() + 1);
    }
    
    return workingDays;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializeDefaultData(): void {
    // Initialize default attendance policy
    const defaultPolicy: AttendancePolicy = {
      id: 'policy_default',
      name: 'Standard Attendance Policy',
      description: 'Default attendance policy for all employees',
      gracePeriodMinutes: 10,
      tardyThresholdMinutes: 15,
      maxDailyHours: 12,
      maxWeeklyHours: 60,
      overtimeThreshold: 8,
      requiredBreakDuration: 30,
      maxBreakDuration: 60,
      geofenceRequired: false,
      deviceRestrictions: [],
      isActive: true,
      effectiveDate: new Date('2024-01-01'),
      applicableRoles: [],
      applicableDepartments: [],
      createdBy: 'system',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.attendancePolicies.set(defaultPolicy.id, defaultPolicy);
    
    this.logger.log('Time & Attendance Service initialized with default data');
  }
}