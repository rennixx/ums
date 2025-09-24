import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  ValidationPipe,
  ParseUUIDPipe,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { TimeAttendanceService } from '../services/time-attendance.service';
import {
  ClockInDto,
  ClockOutDto,
  RecordBreakDto,
  CreateManualTimeEntryDto,
  CreateWorkScheduleDto,
  UpdateWorkScheduleDto,
  RecordOvertimeDto,
  ApproveOvertimeDto,
  GenerateTimesheetDto,
  SubmitTimesheetDto,
  ApproveTimesheetDto,
  CreateTimeAdjustmentDto,
  AttendanceQueryDto,
  BulkAttendanceQueryDto,
  GenerateAttendanceReportDto,
  CreateAttendancePolicyDto,
  UpdateAttendancePolicyDto,
  ResolveAttendanceExceptionDto,
  AttendanceExceptionQueryDto,
} from '../dto/time-attendance.dto';

@ApiTags('HR - Time & Attendance')
@Controller('hr/time-attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class TimeAttendanceController {
  constructor(
    private readonly timeAttendanceService: TimeAttendanceService,
  ) {}

  // ============================================================================
  // TIME ENTRY ENDPOINTS
  // ============================================================================

  @Post('clock-in')
  @Roles('employee', 'hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Clock in for work' })
  @ApiResponse({ status: 201, description: 'Successfully clocked in' })
  @ApiResponse({ status: 400, description: 'Already clocked in or invalid data' })
  async clockIn(@Body(ValidationPipe) clockInDto: ClockInDto) {
    const clockInData = {
      employeeId: clockInDto.employeeId,
      timestamp: clockInDto.timestamp,
      location: clockInDto.location,
      device: clockInDto.device,
      notes: clockInDto.notes
    };
    return this.timeAttendanceService.clockIn(clockInData);
  }

  @Post('clock-out')
  @Roles('employee', 'hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Clock out from work' })
  @ApiResponse({ status: 201, description: 'Successfully clocked out' })
  @ApiResponse({ status: 400, description: 'Not clocked in or invalid data' })
  async clockOut(@Body(ValidationPipe) clockOutDto: ClockOutDto) {
    const clockOutData = {
      employeeId: clockOutDto.employeeId,
      timestamp: clockOutDto.timestamp,
      location: clockOutDto.location,
      device: clockOutDto.device,
      notes: clockOutDto.notes
    };
    return this.timeAttendanceService.clockOut(clockOutData);
  }

  @Post('break')
  @Roles('employee', 'hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Record break start or end' })
  @ApiResponse({ status: 201, description: 'Break recorded successfully' })
  async recordBreak(@Body(ValidationPipe) recordBreakDto: RecordBreakDto) {
    const breakData = {
      employeeId: recordBreakDto.employeeId,
      breakType: recordBreakDto.breakType,
      timestamp: recordBreakDto.timestamp,
      isLunch: recordBreakDto.isLunch,
      notes: recordBreakDto.notes
    };
    return this.timeAttendanceService.recordBreak(breakData);
  }

  @Post('manual-entry')
  @Roles('hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Create manual time entry' })
  @ApiResponse({ status: 201, description: 'Manual time entry created' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async createManualTimeEntry(@Body(ValidationPipe) createManualTimeEntryDto: CreateManualTimeEntryDto) {
    const entryData = {
      employeeId: createManualTimeEntryDto.employeeId,
      entryType: createManualTimeEntryDto.entryType,
      timestamp: createManualTimeEntryDto.timestamp,
      reason: createManualTimeEntryDto.reason,
      enteredBy: createManualTimeEntryDto.enteredBy,
      requiresApproval: createManualTimeEntryDto.requiresApproval
    };
    return this.timeAttendanceService.createManualTimeEntry(entryData);
  }

  // ============================================================================
  // ATTENDANCE ENDPOINTS
  // ============================================================================

  @Get('attendance/:employeeId')
  @Roles('employee', 'hr_admin', 'supervisor', 'hr_manager', 'super_admin')
  @ApiOperation({ summary: 'Get employee attendance records' })
  @ApiParam({ name: 'employeeId', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Attendance records retrieved' })
  async getEmployeeAttendance(
    @Param('employeeId') employeeId: string,
    @Query(ValidationPipe) query: AttendanceQueryDto,
  ) {
    const startDate = query.startDate ? new Date(query.startDate) : new Date();
    const endDate = query.endDate ? new Date(query.endDate) : new Date();
    
    // In a real implementation, this would call service methods to get attendance data
    return {
      employeeId,
      dateRange: { startDate, endDate },
      includeExceptions: query.includeExceptions,
      includeTimeEntries: query.includeTimeEntries,
      message: 'Attendance data would be retrieved from service',
      note: 'Use getAttendanceRecord and related methods from service'
    };
  }

  @Post('attendance/bulk')
  @Roles('hr_admin', 'hr_manager', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Get bulk attendance data' })
  @ApiResponse({ status: 200, description: 'Bulk attendance data retrieved' })
  async getBulkAttendance(@Body(ValidationPipe) bulkAttendanceQueryDto: BulkAttendanceQueryDto) {
    return {
      parameters: bulkAttendanceQueryDto,
      message: 'Bulk attendance data would be retrieved from service',
      note: 'Implement bulk query logic using service methods'
    };
  }

  @Get('attendance/:employeeId/:date')
  @Roles('employee', 'hr_admin', 'supervisor', 'hr_manager', 'super_admin')
  @ApiOperation({ summary: 'Get attendance record for specific date' })
  @ApiParam({ name: 'employeeId', description: 'Employee ID' })
  @ApiParam({ name: 'date', description: 'Date in YYYY-MM-DD format' })
  @ApiResponse({ status: 200, description: 'Attendance record retrieved' })
  @ApiResponse({ status: 404, description: 'Attendance record not found' })
  async getAttendanceRecordByDate(
    @Param('employeeId') employeeId: string,
    @Param('date') date: string,
  ) {
    const workDate = new Date(date);
    return this.timeAttendanceService.getAttendanceRecord(employeeId, workDate);
  }

  // ============================================================================
  // SCHEDULE ENDPOINTS
  // ============================================================================

  @Post('schedules')
  @Roles('hr_admin', 'hr_manager', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Create work schedule for employee' })
  @ApiResponse({ status: 201, description: 'Work schedule created' })
  async createWorkSchedule(@Body(ValidationPipe) createWorkScheduleDto: CreateWorkScheduleDto) {
    const scheduleData = {
      employeeId: createWorkScheduleDto.employeeId,
      scheduleType: createWorkScheduleDto.scheduleType,
      effectiveDate: createWorkScheduleDto.effectiveDate,
      standardWorkHours: createWorkScheduleDto.standardWorkHours,
      workDays: createWorkScheduleDto.workDays,
      timeZone: createWorkScheduleDto.timeZone,
      createdBy: createWorkScheduleDto.createdBy
    };
    return this.timeAttendanceService.createWorkSchedule(scheduleData);
  }

  @Get('schedules/:employeeId')
  @Roles('employee', 'hr_admin', 'supervisor', 'hr_manager', 'super_admin')
  @ApiOperation({ summary: 'Get employee work schedule' })
  @ApiParam({ name: 'employeeId', description: 'Employee ID' })
  @ApiQuery({ name: 'date', required: false, description: 'Specific date for schedule lookup' })
  @ApiResponse({ status: 200, description: 'Work schedule retrieved' })
  async getEmployeeSchedule(
    @Param('employeeId') employeeId: string,
    @Query('date') date?: string,
  ) {
    const scheduleDate = date ? new Date(date) : undefined;
    return this.timeAttendanceService.getEmployeeSchedule(employeeId, scheduleDate);
  }

  @Put('schedules/:scheduleId')
  @Roles('hr_admin', 'hr_manager', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Update work schedule' })
  @ApiParam({ name: 'scheduleId', description: 'Schedule ID' })
  @ApiResponse({ status: 200, description: 'Work schedule updated' })
  async updateWorkSchedule(
    @Param('scheduleId') scheduleId: string,
    @Body(ValidationPipe) updateWorkScheduleDto: UpdateWorkScheduleDto,
  ) {
    return {
      scheduleId,
      updates: updateWorkScheduleDto,
      message: 'Schedule update functionality would be implemented',
      note: 'Add updateWorkSchedule method to service'
    };
  }

  // ============================================================================
  // OVERTIME ENDPOINTS
  // ============================================================================

  @Post('overtime')
  @Roles('employee', 'hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Record overtime request' })
  @ApiResponse({ status: 201, description: 'Overtime recorded' })
  async recordOvertime(@Body(ValidationPipe) recordOvertimeDto: RecordOvertimeDto) {
    const overtimeData = {
      employeeId: recordOvertimeDto.employeeId,
      workDate: recordOvertimeDto.workDate,
      overtimeType: recordOvertimeDto.overtimeType,
      plannedHours: recordOvertimeDto.plannedHours,
      reason: recordOvertimeDto.reason,
      isPreApproved: recordOvertimeDto.isPreApproved || false,
      approvedBy: recordOvertimeDto.approvedBy,
      costCenter: recordOvertimeDto.costCenter,
      projectCode: recordOvertimeDto.projectCode
    };
    return this.timeAttendanceService.recordOvertime(overtimeData);
  }

  @Put('overtime/:overtimeId/approve')
  @Roles('hr_admin', 'supervisor', 'hr_manager', 'super_admin')
  @ApiOperation({ summary: 'Approve or reject overtime request' })
  @ApiParam({ name: 'overtimeId', description: 'Overtime record ID' })
  @ApiResponse({ status: 200, description: 'Overtime approval processed' })
  async approveOvertime(
    @Param('overtimeId') overtimeId: string,
    @Body(ValidationPipe) approveOvertimeDto: ApproveOvertimeDto,
  ) {
    return {
      overtimeId,
      approval: approveOvertimeDto,
      message: 'Overtime approval functionality would be implemented',
      note: 'Add approveOvertime method to service'
    };
  }

  // ============================================================================
  // TIMESHEET ENDPOINTS
  // ============================================================================

  @Post('timesheets/generate')
  @Roles('employee', 'hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Generate timesheet for period' })
  @ApiResponse({ status: 201, description: 'Timesheet generated' })
  async generateTimesheet(@Body(ValidationPipe) generateTimesheetDto: GenerateTimesheetDto) {
    return this.timeAttendanceService.generateTimesheet(
      generateTimesheetDto.employeeId,
      generateTimesheetDto.periodStart,
      generateTimesheetDto.periodEnd
    );
  }

  @Put('timesheets/:timesheetId/submit')
  @Roles('employee', 'hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Submit timesheet for approval' })
  @ApiParam({ name: 'timesheetId', description: 'Timesheet ID' })
  @ApiResponse({ status: 200, description: 'Timesheet submitted' })
  async submitTimesheet(
    @Param('timesheetId') timesheetId: string,
    @Body(ValidationPipe) submitTimesheetDto: SubmitTimesheetDto,
  ) {
    return this.timeAttendanceService.submitTimesheet(timesheetId, submitTimesheetDto.submittedBy);
  }

  @Put('timesheets/:timesheetId/approve')
  @Roles('hr_admin', 'supervisor', 'hr_manager', 'super_admin')
  @ApiOperation({ summary: 'Approve or reject timesheet' })
  @ApiParam({ name: 'timesheetId', description: 'Timesheet ID' })
  @ApiResponse({ status: 200, description: 'Timesheet approval processed' })
  async approveTimesheet(
    @Param('timesheetId') timesheetId: string,
    @Body(ValidationPipe) approveTimesheetDto: ApproveTimesheetDto,
  ) {
    return {
      timesheetId,
      approval: approveTimesheetDto,
      message: 'Timesheet approval functionality would be implemented',
      note: 'Add approveTimesheet method to service'
    };
  }

  @Post('timesheets/:timesheetId/adjustments')
  @Roles('hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Add time adjustment to timesheet' })
  @ApiParam({ name: 'timesheetId', description: 'Timesheet ID' })
  @ApiResponse({ status: 201, description: 'Time adjustment added' })
  async createTimeAdjustment(
    @Param('timesheetId') timesheetId: string,
    @Body(ValidationPipe) createTimeAdjustmentDto: CreateTimeAdjustmentDto,
  ) {
    return {
      timesheetId,
      adjustment: createTimeAdjustmentDto,
      message: 'Time adjustment functionality would be implemented',
      note: 'Add time adjustment methods to service'
    };
  }

  // ============================================================================
  // REPORTING ENDPOINTS
  // ============================================================================

  @Post('reports/generate')
  @Roles('hr_admin', 'hr_manager', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Generate attendance report' })
  @ApiResponse({ status: 201, description: 'Report generated successfully' })
  async generateAttendanceReport(@Body(ValidationPipe) generateAttendanceReportDto: GenerateAttendanceReportDto) {
    const reportData = {
      reportType: generateAttendanceReportDto.reportType,
      parameters: {
        dateRange: {
          startDate: generateAttendanceReportDto.parameters.startDate,
          endDate: generateAttendanceReportDto.parameters.endDate
        },
        employeeIds: generateAttendanceReportDto.parameters.employeeIds,
        departments: generateAttendanceReportDto.parameters.departments,
        locations: generateAttendanceReportDto.parameters.locations,
        includeExceptions: generateAttendanceReportDto.parameters.includeExceptions,
        includeOvertimeBreakdown: generateAttendanceReportDto.parameters.includeOvertimeBreakdown,
        groupBy: generateAttendanceReportDto.parameters.groupBy
      },
      generatedBy: generateAttendanceReportDto.generatedBy
    };
    return this.timeAttendanceService.generateAttendanceReport(reportData);
  }

  // ============================================================================
  // POLICY ENDPOINTS
  // ============================================================================

  @Post('policies')
  @Roles('hr_admin', 'super_admin')
  @ApiOperation({ summary: 'Create attendance policy' })
  @ApiResponse({ status: 201, description: 'Attendance policy created' })
  async createAttendancePolicy(@Body(ValidationPipe) createAttendancePolicyDto: CreateAttendancePolicyDto) {
    return {
      policy: createAttendancePolicyDto,
      message: 'Attendance policy creation would be implemented',
      note: 'Add createAttendancePolicy method to service'
    };
  }

  @Put('policies/:policyId')
  @Roles('hr_admin', 'super_admin')
  @ApiOperation({ summary: 'Update attendance policy' })
  @ApiParam({ name: 'policyId', description: 'Policy ID' })
  @ApiResponse({ status: 200, description: 'Attendance policy updated' })
  async updateAttendancePolicy(
    @Param('policyId') policyId: string,
    @Body(ValidationPipe) updateAttendancePolicyDto: UpdateAttendancePolicyDto,
  ) {
    return {
      policyId,
      updates: updateAttendancePolicyDto,
      message: 'Attendance policy update would be implemented',
      note: 'Add updateAttendancePolicy method to service'
    };
  }

  @Get('policies')
  @Roles('hr_admin', 'hr_manager', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Get attendance policies' })
  @ApiResponse({ status: 200, description: 'Attendance policies retrieved' })
  async getAttendancePolicies() {
    return {
      message: 'Attendance policies retrieval would be implemented',
      note: 'Add getAttendancePolicies method to service'
    };
  }

  // ============================================================================
  // EXCEPTION ENDPOINTS
  // ============================================================================

  @Get('exceptions')
  @Roles('hr_admin', 'hr_manager', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Get attendance exceptions' })
  @ApiResponse({ status: 200, description: 'Attendance exceptions retrieved' })
  async getAttendanceExceptions(@Query(ValidationPipe) query: AttendanceExceptionQueryDto) {
    return {
      query,
      message: 'Attendance exceptions retrieval would be implemented',
      note: 'Add getAttendanceExceptions method to service'
    };
  }

  @Put('exceptions/:exceptionId/resolve')
  @Roles('hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Resolve attendance exception' })
  @ApiParam({ name: 'exceptionId', description: 'Exception ID' })
  @ApiResponse({ status: 200, description: 'Exception resolved' })
  async resolveAttendanceException(
    @Param('exceptionId') exceptionId: string,
    @Body(ValidationPipe) resolveAttendanceExceptionDto: ResolveAttendanceExceptionDto,
  ) {
    return {
      exceptionId,
      resolution: resolveAttendanceExceptionDto,
      message: 'Exception resolution would be implemented',
      note: 'Add resolveAttendanceException method to service'
    };
  }

  // ============================================================================
  // STATUS AND HEALTH CHECK ENDPOINTS
  // ============================================================================

  @Get('health-check')
  @ApiOperation({ summary: 'Health check for time & attendance service' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  async healthCheck() {
    return {
      service: 'Time & Attendance Integration',
      status: 'healthy',
      timestamp: new Date().toISOString(),
      features: [
        'Time tracking (clock in/out)',
        'Break and lunch recording',
        'Schedule management',
        'Overtime tracking',
        'Timesheet generation',
        'Attendance reporting',
        'Exception handling',
        'Policy management'
      ],
      availableMethods: [
        'clockIn',
        'clockOut',
        'recordBreak',
        'createWorkSchedule',
        'recordOvertime',
        'generateTimesheet',
        'generateAttendanceReport'
      ]
    };
  }

  @Get('employee/:employeeId/current-status')
  @Roles('employee', 'hr_admin', 'supervisor', 'super_admin')
  @ApiOperation({ summary: 'Get current time tracking status for employee' })
  @ApiParam({ name: 'employeeId', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Current status retrieved' })
  async getCurrentEmployeeStatus(@Param('employeeId') employeeId: string) {
    return {
      employeeId,
      message: 'Current employee status would be retrieved',
      note: 'Implement getCurrentStatus method in service to show if clocked in, on break, etc.'
    };
  }
}