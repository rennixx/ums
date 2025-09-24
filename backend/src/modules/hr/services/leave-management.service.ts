import { Injectable, Logger, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { format, addDays, differenceInDays, isWeekend, startOfYear, endOfYear, getYear } from 'date-fns';

// Enums and Types
export enum LeaveType {
  VACATION = 'vacation',
  SICK_LEAVE = 'sick_leave',
  PERSONAL = 'personal',
  MATERNITY = 'maternity',
  PATERNITY = 'paternity',
  BEREAVEMENT = 'bereavement',
  JURY_DUTY = 'jury_duty',
  MILITARY = 'military',
  SABBATICAL = 'sabbatical',
  UNPAID = 'unpaid',
  COMPENSATORY = 'compensatory',
  EMERGENCY = 'emergency'
}

export enum LeaveStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed'
}

export enum LeavePriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

export enum ApprovalLevel {
  DIRECT_SUPERVISOR = 'direct_supervisor',
  DEPARTMENT_HEAD = 'department_head',
  HR_MANAGER = 'hr_manager',
  EXECUTIVE = 'executive',
  AUTO_APPROVED = 'auto_approved'
}

export enum HolidayType {
  FEDERAL = 'federal',
  STATE = 'state',
  UNIVERSITY = 'university',
  FLOATING = 'floating',
  RELIGIOUS = 'religious',
  CULTURAL = 'cultural'
}

// Interfaces
export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  departmentId: string;
  departmentName: string;
  supervisorId: string;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  businessDays: number;
  reason: string;
  comments?: string;
  status: LeaveStatus;
  priority: LeavePriority;
  requestedAt: Date;
  approvedAt?: Date;
  rejectedAt?: Date;
  approvedBy?: string;
  rejectedBy?: string;
  rejectionReason?: string;
  attachments: string[];
  isEmergency: boolean;
  isRecurring: boolean;
  recurringPattern?: RecurringPattern;
  replacementEmployeeId?: string;
  handoverNotes?: string;
  returnToWorkDate?: Date;
  actualReturnDate?: Date;
  medicalCertificateRequired: boolean;
  medicalCertificateProvided: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;
}

export interface LeaveBalance {
  id: string;
  employeeId: string;
  year: number;
  leaveType: LeaveType;
  totalAllocation: number;
  usedDays: number;
  pendingDays: number;
  remainingDays: number;
  carriedForward: number;
  maxCarryForward: number;
  accrualRate: number;
  accrualPeriod: 'monthly' | 'bi-weekly' | 'weekly' | 'annually';
  lastAccrualDate: Date;
  expiryDate?: Date;
  isUnlimited: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Holiday {
  id: string;
  name: string;
  date: Date;
  type: HolidayType;
  description?: string;
  isFloating: boolean;
  applicableToAllEmployees: boolean;
  applicableDepartments: string[];
  applicableRoles: string[];
  country: string;
  state?: string;
  observedDate?: Date;
  isRecurring: boolean;
  recurringRule?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface ApprovalWorkflow {
  id: string;
  leaveRequestId: string;
  approvalLevel: ApprovalLevel;
  approverId: string;
  approverName: string;
  approverEmail: string;
  status: LeaveStatus;
  approvedAt?: Date;
  rejectedAt?: Date;
  comments?: string;
  delegatedTo?: string;
  escalatedTo?: string;
  escalationReason?: string;
  isRequired: boolean;
  order: number;
  autoApproval: boolean;
  timeoutHours: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeavePolicy {
  id: string;
  name: string;
  description: string;
  leaveType: LeaveType;
  applicableRoles: string[];
  applicableDepartments: string[];
  employmentType: 'full_time' | 'part_time' | 'contract' | 'intern';
  minimumTenure: number; // in months
  maxConsecutiveDays: number;
  minAdvanceNotice: number; // in days
  maxAdvanceRequest: number; // in days
  requiresApproval: boolean;
  approvalLevels: ApprovalLevel[];
  requiresMedicalCertificate: boolean;
  medicalCertificateThreshold: number; // days
  allowsCarryForward: boolean;
  maxCarryForwardDays: number;
  allowsEncashment: boolean;
  encashmentRate: number;
  accrualEnabled: boolean;
  accrualRate: number;
  accrualCap: number;
  blackoutPeriods: BlackoutPeriod[];
  holidayInclusion: 'include' | 'exclude' | 'partial';
  weekendInclusion: 'include' | 'exclude';
  isActive: boolean;
  effectiveFrom: Date;
  effectiveTo?: Date;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface BlackoutPeriod {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  description?: string;
  applicableDepartments: string[];
  exemptEmployees: string[];
  severity: 'strict' | 'preference' | 'warning';
}

export interface RecurringPattern {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  monthOfYear?: number;
  endDate?: Date;
  occurrences?: number;
}

export interface LeaveCalendar {
  date: Date;
  isHoliday: boolean;
  holidayName?: string;
  isWeekend: boolean;
  hasLeaveRequests: boolean;
  leaveRequests: LeaveRequest[];
  isBlackoutPeriod: boolean;
  blackoutReason?: string;
}

export interface LeaveReport {
  id: string;
  reportType: 'department' | 'employee' | 'type' | 'period' | 'balance';
  title: string;
  generatedBy: string;
  generatedAt: Date;
  parameters: any;
  data: any;
  summary: {
    totalRequests: number;
    approvedRequests: number;
    pendingRequests: number;
    rejectedRequests: number;
    totalDaysTaken: number;
    averageDaysPerEmployee: number;
    mostUsedLeaveType: string;
    departmentStats: any[];
  };
}

@Injectable()
export class LeaveManagementService {
  private readonly logger = new Logger(LeaveManagementService.name);
  
  // In-memory storage for demo - replace with actual database
  private leaveRequests = new Map<string, LeaveRequest>();
  private leaveBalances = new Map<string, LeaveBalance>();
  private holidays = new Map<string, Holiday>();
  private approvalWorkflows = new Map<string, ApprovalWorkflow>();
  private leavePolicies = new Map<string, LeavePolicy>();
  private blackoutPeriods = new Map<string, BlackoutPeriod>();

  constructor() {
    this.initializeDefaultData();
    this.logger.log('Leave Management Service initialized');
  }

  private initializeDefaultData(): void {
    // Initialize default holidays
    this.createDefaultHolidays();
    
    // Initialize default policies
    this.createDefaultPolicies();
    
    // Initialize sample data for demo
    this.createSampleData();
  }

  private createDefaultHolidays(): void {
    const currentYear = getYear(new Date());
    const defaultHolidays = [
      { name: "New Year's Day", date: new Date(currentYear, 0, 1), type: HolidayType.FEDERAL },
      { name: "Martin Luther King Jr. Day", date: new Date(currentYear, 0, 15), type: HolidayType.FEDERAL },
      { name: "Presidents' Day", date: new Date(currentYear, 1, 19), type: HolidayType.FEDERAL },
      { name: "Memorial Day", date: new Date(currentYear, 4, 27), type: HolidayType.FEDERAL },
      { name: "Independence Day", date: new Date(currentYear, 6, 4), type: HolidayType.FEDERAL },
      { name: "Labor Day", date: new Date(currentYear, 8, 2), type: HolidayType.FEDERAL },
      { name: "Columbus Day", date: new Date(currentYear, 9, 14), type: HolidayType.FEDERAL },
      { name: "Veterans Day", date: new Date(currentYear, 10, 11), type: HolidayType.FEDERAL },
      { name: "Thanksgiving Day", date: new Date(currentYear, 10, 28), type: HolidayType.FEDERAL },
      { name: "Christmas Day", date: new Date(currentYear, 11, 25), type: HolidayType.FEDERAL },
    ];

    defaultHolidays.forEach(holiday => {
      const holidayRecord: Holiday = {
        id: this.generateId('holiday'),
        name: holiday.name,
        date: holiday.date,
        type: holiday.type,
        isFloating: false,
        applicableToAllEmployees: true,
        applicableDepartments: [],
        applicableRoles: [],
        country: 'US',
        isRecurring: true,
        recurringRule: 'YEARLY',
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: 'system',
      };
      this.holidays.set(holidayRecord.id, holidayRecord);
    });
  }

  private createDefaultPolicies(): void {
    // Vacation Leave Policy
    const vacationPolicy: LeavePolicy = {
      id: this.generateId('policy'),
      name: 'Standard Vacation Leave',
      description: 'Standard vacation leave policy for full-time employees',
      leaveType: LeaveType.VACATION,
      applicableRoles: ['employee', 'manager', 'director'],
      applicableDepartments: [],
      employmentType: 'full_time',
      minimumTenure: 3,
      maxConsecutiveDays: 15,
      minAdvanceNotice: 14,
      maxAdvanceRequest: 365,
      requiresApproval: true,
      approvalLevels: [ApprovalLevel.DIRECT_SUPERVISOR],
      requiresMedicalCertificate: false,
      medicalCertificateThreshold: 0,
      allowsCarryForward: true,
      maxCarryForwardDays: 5,
      allowsEncashment: true,
      encashmentRate: 1.0,
      accrualEnabled: true,
      accrualRate: 1.67, // 20 days per year
      accrualCap: 30,
      blackoutPeriods: [],
      holidayInclusion: 'exclude',
      weekendInclusion: 'exclude',
      isActive: true,
      effectiveFrom: new Date(2024, 0, 1),
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'system',
    };

    // Sick Leave Policy
    const sickPolicy: LeavePolicy = {
      id: this.generateId('policy'),
      name: 'Sick Leave Policy',
      description: 'Sick leave policy for all employees',
      leaveType: LeaveType.SICK_LEAVE,
      applicableRoles: ['employee', 'manager', 'director'],
      applicableDepartments: [],
      employmentType: 'full_time',
      minimumTenure: 0,
      maxConsecutiveDays: 90,
      minAdvanceNotice: 0,
      maxAdvanceRequest: 30,
      requiresApproval: false,
      approvalLevels: [ApprovalLevel.AUTO_APPROVED],
      requiresMedicalCertificate: true,
      medicalCertificateThreshold: 3,
      allowsCarryForward: true,
      maxCarryForwardDays: 10,
      allowsEncashment: false,
      encashmentRate: 0,
      accrualEnabled: true,
      accrualRate: 1.0, // 12 days per year
      accrualCap: 60,
      blackoutPeriods: [],
      holidayInclusion: 'exclude',
      weekendInclusion: 'exclude',
      isActive: true,
      effectiveFrom: new Date(2024, 0, 1),
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: 'system',
    };

    this.leavePolicies.set(vacationPolicy.id, vacationPolicy);
    this.leavePolicies.set(sickPolicy.id, sickPolicy);
  }

  private createSampleData(): void {
    // Create sample leave balances for demo
    const sampleEmployeeIds = ['emp001', 'emp002', 'emp003', 'emp004', 'emp005'];
    const currentYear = getYear(new Date());

    sampleEmployeeIds.forEach(employeeId => {
      // Vacation balance
      const vacationBalance: LeaveBalance = {
        id: this.generateId('balance'),
        employeeId,
        year: currentYear,
        leaveType: LeaveType.VACATION,
        totalAllocation: 20,
        usedDays: 5,
        pendingDays: 2,
        remainingDays: 13,
        carriedForward: 0,
        maxCarryForward: 5,
        accrualRate: 1.67,
        accrualPeriod: 'monthly',
        lastAccrualDate: new Date(),
        isUnlimited: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Sick leave balance
      const sickBalance: LeaveBalance = {
        id: this.generateId('balance'),
        employeeId,
        year: currentYear,
        leaveType: LeaveType.SICK_LEAVE,
        totalAllocation: 12,
        usedDays: 2,
        pendingDays: 0,
        remainingDays: 10,
        carriedForward: 0,
        maxCarryForward: 10,
        accrualRate: 1.0,
        accrualPeriod: 'monthly',
        lastAccrualDate: new Date(),
        isUnlimited: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.leaveBalances.set(vacationBalance.id, vacationBalance);
      this.leaveBalances.set(sickBalance.id, sickBalance);
    });
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Leave Request Management
  async createLeaveRequest(requestData: {
    employeeId: string;
    employeeName: string;
    employeeEmail: string;
    departmentId: string;
    departmentName: string;
    supervisorId: string;
    leaveType: LeaveType;
    startDate: Date;
    endDate: Date;
    reason: string;
    comments?: string;
    priority?: LeavePriority;
    isEmergency?: boolean;
    isRecurring?: boolean;
    recurringPattern?: RecurringPattern;
    replacementEmployeeId?: string;
    handoverNotes?: string;
    attachments?: string[];
    createdBy: string;
  }): Promise<LeaveRequest> {
    try {
      // Validate dates
      if (requestData.startDate >= requestData.endDate) {
        throw new BadRequestException('End date must be after start date');
      }

      // Check policy compliance
      const policy = await this.getApplicablePolicy(requestData.leaveType, requestData.employeeId);
      if (policy) {
        await this.validatePolicyCompliance(requestData, policy);
      }

      // Calculate business days
      const totalDays = differenceInDays(requestData.endDate, requestData.startDate) + 1;
      const businessDays = this.calculateBusinessDays(requestData.startDate, requestData.endDate);

      // Check leave balance
      await this.validateLeaveBalance(requestData.employeeId, requestData.leaveType, businessDays);

      const leaveRequest: LeaveRequest = {
        id: this.generateId('leave'),
        employeeId: requestData.employeeId,
        employeeName: requestData.employeeName,
        employeeEmail: requestData.employeeEmail,
        departmentId: requestData.departmentId,
        departmentName: requestData.departmentName,
        supervisorId: requestData.supervisorId,
        leaveType: requestData.leaveType,
        startDate: requestData.startDate,
        endDate: requestData.endDate,
        totalDays,
        businessDays,
        reason: requestData.reason,
        comments: requestData.comments,
        status: policy?.requiresApproval ? LeaveStatus.PENDING : LeaveStatus.APPROVED,
        priority: requestData.priority || LeavePriority.NORMAL,
        requestedAt: new Date(),
        attachments: requestData.attachments || [],
        isEmergency: requestData.isEmergency || false,
        isRecurring: requestData.isRecurring || false,
        recurringPattern: requestData.recurringPattern,
        replacementEmployeeId: requestData.replacementEmployeeId,
        handoverNotes: requestData.handoverNotes,
        medicalCertificateRequired: policy?.requiresMedicalCertificate && businessDays >= (policy?.medicalCertificateThreshold || 3),
        medicalCertificateProvided: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: requestData.createdBy,
        updatedBy: requestData.createdBy,
      };

      this.leaveRequests.set(leaveRequest.id, leaveRequest);

      // Create approval workflow if required
      if (policy?.requiresApproval) {
        await this.createApprovalWorkflow(leaveRequest.id, policy.approvalLevels);
      }

      // Update leave balance (pending)
      await this.updateLeaveBalance(requestData.employeeId, requestData.leaveType, businessDays, 'pending');

      this.logger.log(`Leave request created: ${leaveRequest.id} for employee: ${requestData.employeeId}`);
      return leaveRequest;
    } catch (error) {
      this.logger.error(`Failed to create leave request: ${error.message}`);
      throw error;
    }
  }

  async approveLeaveRequest(requestId: string, approverId: string, comments?: string): Promise<LeaveRequest> {
    const request = this.leaveRequests.get(requestId);
    if (!request) {
      throw new NotFoundException('Leave request not found');
    }

    if (request.status !== LeaveStatus.PENDING) {
      throw new BadRequestException('Leave request is not in pending status');
    }

    // Update request status
    request.status = LeaveStatus.APPROVED;
    request.approvedAt = new Date();
    request.approvedBy = approverId;
    request.updatedAt = new Date();

    if (comments) {
      request.comments = comments;
    }

    // Update leave balance (move from pending to used)
    await this.updateLeaveBalance(request.employeeId, request.leaveType, -request.businessDays, 'pending');
    await this.updateLeaveBalance(request.employeeId, request.leaveType, request.businessDays, 'used');

    this.leaveRequests.set(requestId, request);
    this.logger.log(`Leave request approved: ${requestId} by ${approverId}`);
    return request;
  }

  async rejectLeaveRequest(requestId: string, rejectorId: string, rejectionReason: string): Promise<LeaveRequest> {
    const request = this.leaveRequests.get(requestId);
    if (!request) {
      throw new NotFoundException('Leave request not found');
    }

    if (request.status !== LeaveStatus.PENDING) {
      throw new BadRequestException('Leave request is not in pending status');
    }

    // Update request status
    request.status = LeaveStatus.REJECTED;
    request.rejectedAt = new Date();
    request.rejectedBy = rejectorId;
    request.rejectionReason = rejectionReason;
    request.updatedAt = new Date();

    // Restore leave balance (remove from pending)
    await this.updateLeaveBalance(request.employeeId, request.leaveType, -request.businessDays, 'pending');

    this.leaveRequests.set(requestId, request);
    this.logger.log(`Leave request rejected: ${requestId} by ${rejectorId}`);
    return request;
  }

  async cancelLeaveRequest(requestId: string, cancelledBy: string, reason?: string): Promise<LeaveRequest> {
    const request = this.leaveRequests.get(requestId);
    if (!request) {
      throw new NotFoundException('Leave request not found');
    }

    if (![LeaveStatus.PENDING, LeaveStatus.APPROVED].includes(request.status)) {
      throw new BadRequestException('Leave request cannot be cancelled');
    }

    const oldStatus = request.status;
    request.status = LeaveStatus.CANCELLED;
    request.updatedAt = new Date();
    request.updatedBy = cancelledBy;

    if (reason) {
      request.comments = request.comments ? `${request.comments}\nCancellation reason: ${reason}` : `Cancellation reason: ${reason}`;
    }

    // Restore leave balance
    if (oldStatus === LeaveStatus.PENDING) {
      await this.updateLeaveBalance(request.employeeId, request.leaveType, -request.businessDays, 'pending');
    } else if (oldStatus === LeaveStatus.APPROVED) {
      await this.updateLeaveBalance(request.employeeId, request.leaveType, -request.businessDays, 'used');
    }

    this.leaveRequests.set(requestId, request);
    this.logger.log(`Leave request cancelled: ${requestId} by ${cancelledBy}`);
    return request;
  }

  // Leave Balance Management
  async getLeaveBalance(employeeId: string, year?: number): Promise<LeaveBalance[]> {
    const targetYear = year || getYear(new Date());
    const balances = Array.from(this.leaveBalances.values())
      .filter(balance => balance.employeeId === employeeId && balance.year === targetYear);

    return balances;
  }

  async updateLeaveBalance(
    employeeId: string, 
    leaveType: LeaveType, 
    days: number, 
    operation: 'used' | 'pending' | 'allocation' | 'carryforward'
  ): Promise<void> {
    const currentYear = getYear(new Date());
    const balanceKey = `${employeeId}_${leaveType}_${currentYear}`;
    
    let balance = Array.from(this.leaveBalances.values())
      .find(b => b.employeeId === employeeId && b.leaveType === leaveType && b.year === currentYear);

    if (!balance) {
      // Create new balance if not exists
      balance = {
        id: this.generateId('balance'),
        employeeId,
        year: currentYear,
        leaveType,
        totalAllocation: 0,
        usedDays: 0,
        pendingDays: 0,
        remainingDays: 0,
        carriedForward: 0,
        maxCarryForward: 0,
        accrualRate: 0,
        accrualPeriod: 'monthly',
        lastAccrualDate: new Date(),
        isUnlimited: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.leaveBalances.set(balance.id, balance);
    }

    // Update based on operation
    switch (operation) {
      case 'used':
        balance.usedDays += days;
        break;
      case 'pending':
        balance.pendingDays += days;
        break;
      case 'allocation':
        balance.totalAllocation += days;
        break;
      case 'carryforward':
        balance.carriedForward += days;
        break;
    }

    // Recalculate remaining days
    balance.remainingDays = balance.totalAllocation + balance.carriedForward - balance.usedDays - balance.pendingDays;
    balance.updatedAt = new Date();

    this.leaveBalances.set(balance.id, balance);
  }

  // Policy Management
  async getApplicablePolicy(leaveType: LeaveType, employeeId: string): Promise<LeavePolicy | null> {
    // In a real implementation, this would check employee details against policy criteria
    const policies = Array.from(this.leavePolicies.values())
      .filter(policy => policy.leaveType === leaveType && policy.isActive);

    return policies.length > 0 ? policies[0] : null;
  }

  async validatePolicyCompliance(requestData: any, policy: LeavePolicy): Promise<void> {
    const advanceNotice = differenceInDays(requestData.startDate, new Date());
    
    if (advanceNotice < policy.minAdvanceNotice) {
      throw new BadRequestException(`Minimum advance notice of ${policy.minAdvanceNotice} days required`);
    }

    const requestDays = differenceInDays(requestData.endDate, requestData.startDate) + 1;
    if (requestDays > policy.maxConsecutiveDays) {
      throw new BadRequestException(`Maximum consecutive days allowed: ${policy.maxConsecutiveDays}`);
    }

    // Check blackout periods
    const isInBlackout = policy.blackoutPeriods.some(period => 
      requestData.startDate <= period.endDate && requestData.endDate >= period.startDate
    );
    
    if (isInBlackout) {
      throw new BadRequestException('Requested dates fall within a blackout period');
    }
  }

  async validateLeaveBalance(employeeId: string, leaveType: LeaveType, requestedDays: number): Promise<void> {
    const balances = await this.getLeaveBalance(employeeId);
    const typeBalance = balances.find(b => b.leaveType === leaveType);

    if (!typeBalance) {
      throw new BadRequestException(`No leave balance found for ${leaveType}`);
    }

    if (!typeBalance.isUnlimited && typeBalance.remainingDays < requestedDays) {
      throw new BadRequestException(`Insufficient leave balance. Available: ${typeBalance.remainingDays}, Requested: ${requestedDays}`);
    }
  }

  // Utility Methods
  private calculateBusinessDays(startDate: Date, endDate: Date): number {
    let businessDays = 0;
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      if (!isWeekend(currentDate) && !this.isHoliday(currentDate)) {
        businessDays++;
      }
      currentDate = addDays(currentDate, 1);
    }

    return businessDays;
  }

  private isHoliday(date: Date): boolean {
    return Array.from(this.holidays.values()).some(holiday => 
      format(holiday.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
  }

  async createApprovalWorkflow(leaveRequestId: string, approvalLevels: ApprovalLevel[]): Promise<void> {
    // Implementation for creating approval workflow
    // This would involve creating approval steps for each level
    approvalLevels.forEach((level, index) => {
      const workflow: ApprovalWorkflow = {
        id: this.generateId('workflow'),
        leaveRequestId,
        approvalLevel: level,
        approverId: 'supervisor_' + index, // This would be determined based on org structure
        approverName: `Approver ${index + 1}`,
        approverEmail: `approver${index + 1}@university.edu`,
        status: LeaveStatus.PENDING,
        isRequired: true,
        order: index + 1,
        autoApproval: level === ApprovalLevel.AUTO_APPROVED,
        timeoutHours: 48,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.approvalWorkflows.set(workflow.id, workflow);
    });
  }

  // Query Methods
  async getLeaveRequests(filters: {
    employeeId?: string;
    departmentId?: string;
    status?: LeaveStatus;
    leaveType?: LeaveType;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }): Promise<{ requests: LeaveRequest[]; total: number }> {
    let requests = Array.from(this.leaveRequests.values());

    // Apply filters
    if (filters.employeeId) {
      requests = requests.filter(r => r.employeeId === filters.employeeId);
    }
    if (filters.departmentId) {
      requests = requests.filter(r => r.departmentId === filters.departmentId);
    }
    if (filters.status) {
      requests = requests.filter(r => r.status === filters.status);
    }
    if (filters.leaveType) {
      requests = requests.filter(r => r.leaveType === filters.leaveType);
    }
    if (filters.startDate) {
      requests = requests.filter(r => r.startDate >= filters.startDate);
    }
    if (filters.endDate) {
      requests = requests.filter(r => r.endDate <= filters.endDate);
    }

    // Sort by request date (newest first)
    requests.sort((a, b) => b.requestedAt.getTime() - a.requestedAt.getTime());

    const total = requests.length;
    const offset = filters.offset || 0;
    const limit = filters.limit || 50;
    const paginatedRequests = requests.slice(offset, offset + limit);

    return { requests: paginatedRequests, total };
  }

  async getLeaveCalendar(startDate: Date, endDate: Date, departmentId?: string): Promise<LeaveCalendar[]> {
    const calendar: LeaveCalendar[] = [];
    let currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      const dayRequests = Array.from(this.leaveRequests.values())
        .filter(request => {
          const inDateRange = currentDate >= request.startDate && currentDate <= request.endDate;
          const departmentMatch = !departmentId || request.departmentId === departmentId;
          const approved = request.status === LeaveStatus.APPROVED;
          return inDateRange && departmentMatch && approved;
        });

      const calendarDay: LeaveCalendar = {
        date: new Date(currentDate),
        isHoliday: this.isHoliday(currentDate),
        holidayName: this.getHolidayName(currentDate),
        isWeekend: isWeekend(currentDate),
        hasLeaveRequests: dayRequests.length > 0,
        leaveRequests: dayRequests,
        isBlackoutPeriod: this.isBlackoutPeriod(currentDate),
        blackoutReason: this.getBlackoutReason(currentDate),
      };

      calendar.push(calendarDay);
      currentDate = addDays(currentDate, 1);
    }

    return calendar;
  }

  private getHolidayName(date: Date): string | undefined {
    const holiday = Array.from(this.holidays.values())
      .find(h => format(h.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'));
    return holiday?.name;
  }

  private isBlackoutPeriod(date: Date): boolean {
    return Array.from(this.blackoutPeriods.values())
      .some(period => date >= period.startDate && date <= period.endDate);
  }

  private getBlackoutReason(date: Date): string | undefined {
    const period = Array.from(this.blackoutPeriods.values())
      .find(p => date >= p.startDate && date <= p.endDate);
    return period?.description;
  }

  // Reports and Analytics
  async generateLeaveReport(reportType: 'department' | 'employee' | 'type' | 'period' | 'balance', parameters: any): Promise<LeaveReport> {
    const report: LeaveReport = {
      id: this.generateId('report'),
      reportType,
      title: `Leave Report - ${reportType.charAt(0).toUpperCase() + reportType.slice(1)}`,
      generatedBy: parameters.generatedBy || 'system',
      generatedAt: new Date(),
      parameters,
      data: {},
      summary: {
        totalRequests: 0,
        approvedRequests: 0,
        pendingRequests: 0,
        rejectedRequests: 0,
        totalDaysTaken: 0,
        averageDaysPerEmployee: 0,
        mostUsedLeaveType: '',
        departmentStats: [],
      },
    };

    // Generate report data based on type
    switch (reportType) {
      case 'department':
        report.data = await this.generateDepartmentReport(parameters);
        break;
      case 'employee':
        report.data = await this.generateEmployeeReport(parameters);
        break;
      case 'type':
        report.data = await this.generateLeaveTypeReport(parameters);
        break;
      case 'period':
        report.data = await this.generatePeriodReport(parameters);
        break;
      case 'balance':
        report.data = await this.generateBalanceReport(parameters);
        break;
    }

    return report;
  }

  private async generateDepartmentReport(parameters: any): Promise<any> {
    // Implementation for department-wise leave report
    return {
      departments: [],
      totalEmployees: 0,
      avgLeaveUtilization: 0,
    };
  }

  private async generateEmployeeReport(parameters: any): Promise<any> {
    // Implementation for employee leave report
    return {
      employeeId: parameters.employeeId,
      leaveHistory: [],
      currentBalances: [],
      utilizationRate: 0,
    };
  }

  private async generateLeaveTypeReport(parameters: any): Promise<any> {
    // Implementation for leave type analysis
    return {
      leaveTypes: [],
      mostPopular: '',
      trends: [],
    };
  }

  private async generatePeriodReport(parameters: any): Promise<any> {
    // Implementation for period-based report
    return {
      period: parameters.period,
      totalRequests: 0,
      approvalRate: 0,
      trends: [],
    };
  }

  private async generateBalanceReport(parameters: any): Promise<any> {
    // Implementation for balance analysis
    return {
      totalAllocated: 0,
      totalUsed: 0,
      utilizationRate: 0,
      expiringSoon: [],
    };
  }

  // Holiday Management
  async createHoliday(holidayData: {
    name: string;
    date: Date;
    type: HolidayType;
    description?: string;
    isFloating?: boolean;
    applicableToAllEmployees?: boolean;
    applicableDepartments?: string[];
    applicableRoles?: string[];
    country?: string;
    state?: string;
    observedDate?: Date;
    isRecurring?: boolean;
    recurringRule?: string;
    createdBy: string;
  }): Promise<Holiday> {
    const holiday: Holiday = {
      id: this.generateId('holiday'),
      name: holidayData.name,
      date: holidayData.date,
      type: holidayData.type,
      description: holidayData.description,
      isFloating: holidayData.isFloating || false,
      applicableToAllEmployees: holidayData.applicableToAllEmployees ?? true,
      applicableDepartments: holidayData.applicableDepartments || [],
      applicableRoles: holidayData.applicableRoles || [],
      country: holidayData.country || 'US',
      state: holidayData.state,
      observedDate: holidayData.observedDate,
      isRecurring: holidayData.isRecurring || false,
      recurringRule: holidayData.recurringRule,
      createdAt: new Date(),
      updatedAt: new Date(),
      createdBy: holidayData.createdBy,
    };

    this.holidays.set(holiday.id, holiday);
    this.logger.log(`Holiday created: ${holiday.name} on ${format(holiday.date, 'yyyy-MM-dd')}`);
    return holiday;
  }

  async getHolidays(year?: number): Promise<Holiday[]> {
    const targetYear = year || getYear(new Date());
    return Array.from(this.holidays.values())
      .filter(holiday => getYear(holiday.date) === targetYear)
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  // Leave Policy Management
  async createLeavePolicy(policyData: Omit<LeavePolicy, 'id' | 'createdAt' | 'updatedAt'>): Promise<LeavePolicy> {
    const policy: LeavePolicy = {
      id: this.generateId('policy'),
      ...policyData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.leavePolicies.set(policy.id, policy);
    this.logger.log(`Leave policy created: ${policy.name} for ${policy.leaveType}`);
    return policy;
  }

  async getLeavePolicies(leaveType?: LeaveType): Promise<LeavePolicy[]> {
    let policies = Array.from(this.leavePolicies.values());
    
    if (leaveType) {
      policies = policies.filter(policy => policy.leaveType === leaveType);
    }

    return policies.filter(policy => policy.isActive);
  }

  // System Methods
  async getSystemStats(): Promise<any> {
    const totalRequests = this.leaveRequests.size;
    const totalBalances = this.leaveBalances.size;
    const totalHolidays = this.holidays.size;
    const totalPolicies = this.leavePolicies.size;

    const requests = Array.from(this.leaveRequests.values());
    const pendingRequests = requests.filter(r => r.status === LeaveStatus.PENDING).length;
    const approvedRequests = requests.filter(r => r.status === LeaveStatus.APPROVED).length;

    return {
      totalRequests,
      totalBalances,
      totalHolidays,
      totalPolicies,
      pendingRequests,
      approvedRequests,
      systemHealth: 'healthy',
      lastUpdated: new Date(),
    };
  }
}