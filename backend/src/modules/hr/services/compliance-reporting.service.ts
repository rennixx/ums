import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { format, startOfYear, endOfYear, startOfMonth, endOfMonth, subYears, addDays } from 'date-fns';

// Enums and Types
export enum ComplianceType {
  LABOR_LAW = 'labor_law',
  WAGE_HOUR = 'wage_hour',
  EEOC = 'eeoc',
  OSHA = 'osha',
  FMLA = 'fmla',
  ADA = 'ada',
  FLSA = 'flsa',
  COBRA = 'cobra',
  HIPAA = 'hipaa',
  SOX = 'sox',
  GDPR = 'gdpr',
  CCPA = 'ccpa',
  STATE_SPECIFIC = 'state_specific',
  UNIVERSITY_POLICY = 'university_policy'
}

export enum ComplianceStatus {
  COMPLIANT = 'compliant',
  NON_COMPLIANT = 'non_compliant',
  PENDING_REVIEW = 'pending_review',
  REQUIRES_ACTION = 'requires_action',
  UNDER_INVESTIGATION = 'under_investigation',
  RESOLVED = 'resolved',
  EXEMPTED = 'exempted'
}

export enum ReportType {
  EEO1 = 'eeo1',
  AFFIRMATIVE_ACTION = 'affirmative_action',
  WAGE_HOUR_SUMMARY = 'wage_hour_summary',
  SAFETY_INCIDENT = 'safety_incident',
  TRAINING_COMPLIANCE = 'training_compliance',
  AUDIT_TRAIL = 'audit_trail',
  POLICY_ADHERENCE = 'policy_adherence',
  BACKGROUND_CHECK = 'background_check',
  I9_VERIFICATION = 'i9_verification',
  PAYROLL_AUDIT = 'payroll_audit',
  BENEFITS_COMPLIANCE = 'benefits_compliance',
  LEAVE_COMPLIANCE = 'leave_compliance',
  TERMINATION_ANALYSIS = 'termination_analysis',
  DIVERSITY_METRICS = 'diversity_metrics',
  PAY_EQUITY = 'pay_equity'
}

export enum AuditLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum RegulatoryBody {
  EEOC = 'eeoc',
  DOL = 'dol',
  OSHA = 'osha',
  IRS = 'irs',
  STATE_LABOR = 'state_labor',
  UNIVERSITY_BOARD = 'university_board',
  ACCREDITATION = 'accreditation',
  FEDERAL_CONTRACTOR = 'federal_contractor'
}

// Interfaces
export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  type: ComplianceType;
  regulatoryBody: RegulatoryBody;
  applicableRoles: string[];
  applicableDepartments: string[];
  requirementText: string;
  consequences: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually' | 'as_needed';
  autoCheck: boolean;
  checkLogic: string;
  threshold: {
    warning: number;
    violation: number;
    unit: string;
  };
  isActive: boolean;
  effectiveDate: Date;
  expiryDate?: Date;
  lastChecked?: Date;
  nextCheckDate: Date;
  tags: string[];
  relatedPolicies: string[];
  documentation: string[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface ComplianceViolation {
  id: string;
  ruleId: string;
  ruleName: string;
  employeeId?: string;
  employeeName?: string;
  departmentId?: string;
  departmentName?: string;
  violationType: ComplianceType;
  severity: AuditLevel;
  status: ComplianceStatus;
  description: string;
  detectedAt: Date;
  detectedBy: string;
  dueDate?: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
  resolutionNotes?: string;
  evidenceFiles: string[];
  correctiveActions: CorrectiveAction[];
  riskAssessment: {
    financialImpact: number;
    reputationalRisk: AuditLevel;
    legalRisk: AuditLevel;
    operationalImpact: AuditLevel;
  };
  notificationsSent: string[];
  escalationLevel: number;
  recurrence: boolean;
  relatedViolations: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CorrectiveAction {
  id: string;
  violationId: string;
  action: string;
  description: string;
  assignedTo: string;
  dueDate: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: AuditLevel;
  estimatedCost?: number;
  actualCost?: number;
  completedAt?: Date;
  completedBy?: string;
  notes?: string;
  followUpRequired: boolean;
  followUpDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditTrail {
  id: string;
  entityType: string;
  entityId: string;
  action: string;
  field?: string;
  oldValue?: any;
  newValue?: any;
  performedBy: string;
  performedByName: string;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  reason?: string;
  approvedBy?: string;
  riskLevel: AuditLevel;
  complianceImpact: boolean;
  tags: string[];
  metadata: any;
  timestamp: Date;
}

export interface ComplianceReport {
  id: string;
  reportType: ReportType;
  title: string;
  description: string;
  period: {
    startDate: Date;
    endDate: Date;
  };
  scope: {
    departments: string[];
    employees: string[];
    complianceTypes: ComplianceType[];
  };
  generatedBy: string;
  generatedAt: Date;
  status: 'generating' | 'completed' | 'error' | 'approved' | 'submitted';
  approvedBy?: string;
  approvedAt?: Date;
  submittedTo?: string;
  submittedAt?: Date;
  data: any;
  summary: {
    totalEmployees: number;
    compliantCount: number;
    violationCount: number;
    pendingReviewCount: number;
    riskScore: number;
    recommendations: string[];
  };
  charts: ChartData[];
  attachments: string[];
  distributionList: string[];
  confidentialityLevel: 'public' | 'internal' | 'restricted' | 'confidential';
  retentionPeriod: number; // years
  scheduledReports?: ScheduledReport;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChartData {
  id: string;
  title: string;
  type: 'bar' | 'line' | 'pie' | 'donut' | 'scatter' | 'area';
  data: any;
  labels: string[];
  colors: string[];
  description?: string;
}

export interface ScheduledReport {
  id: string;
  reportType: ReportType;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';
  dayOfWeek?: number;
  dayOfMonth?: number;
  recipients: string[];
  isActive: boolean;
  lastGenerated?: Date;
  nextScheduled: Date;
  parameters: any;
}

export interface ComplianceTraining {
  id: string;
  name: string;
  description: string;
  type: ComplianceType;
  requiredFor: {
    roles: string[];
    departments: string[];
    employmentTypes: string[];
  };
  frequency: 'once' | 'annually' | 'bi-annually' | 'quarterly';
  duration: number; // minutes
  expiryPeriod: number; // months
  passingScore: number; // percentage
  mandatory: boolean;
  certificationRequired: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ComplianceMetrics {
  period: {
    startDate: Date;
    endDate: Date;
  };
  overallScore: number;
  byType: {
    [key in ComplianceType]?: {
      score: number;
      violationCount: number;
      riskLevel: AuditLevel;
    };
  };
  trends: {
    month: string;
    score: number;
    violations: number;
  }[];
  topViolations: {
    rule: string;
    count: number;
    severity: AuditLevel;
  }[];
  departmentScores: {
    department: string;
    score: number;
    riskLevel: AuditLevel;
  }[];
  actionItems: {
    priority: AuditLevel;
    description: string;
    dueDate: Date;
    assignee: string;
  }[];
}

@Injectable()
export class ComplianceReportingService {
  private readonly logger = new Logger(ComplianceReportingService.name);
  
  // In-memory storage for demo - replace with actual database
  private complianceRules = new Map<string, ComplianceRule>();
  private complianceViolations = new Map<string, ComplianceViolation>();
  private correctiveActions = new Map<string, CorrectiveAction>();
  private auditTrails = new Map<string, AuditTrail>();
  private complianceReports = new Map<string, ComplianceReport>();
  private scheduledReports = new Map<string, ScheduledReport>();
  private complianceTrainings = new Map<string, ComplianceTraining>();

  constructor() {
    this.initializeDefaultData();
    this.logger.log('Compliance Reporting Service initialized');
  }

  private initializeDefaultData(): void {
    // Initialize default compliance rules
    this.createDefaultRules();
    
    // Initialize sample data for demo
    this.createSampleData();
  }

  private createDefaultRules(): void {
    const defaultRules: Omit<ComplianceRule, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        name: 'EEO-1 Reporting',
        description: 'Annual Equal Employment Opportunity reporting to EEOC',
        type: ComplianceType.EEOC,
        regulatoryBody: RegulatoryBody.EEOC,
        applicableRoles: ['all'],
        applicableDepartments: ['all'],
        requirementText: 'Submit EEO-1 report by March 31st annually for employers with 100+ employees',
        consequences: 'Fines up to $110,000 for willful violations',
        frequency: 'annually',
        autoCheck: true,
        checkLogic: 'employee_count >= 100 AND report_submission_date > march_31',
        threshold: {
          warning: 30,
          violation: 0,
          unit: 'days_before_deadline'
        },
        isActive: true,
        effectiveDate: new Date('2024-01-01'),
        nextCheckDate: new Date('2025-02-01'),
        tags: ['eeoc', 'reporting', 'annual'],
        relatedPolicies: ['equal-opportunity-policy'],
        documentation: ['eeo1-form', 'submission-guidelines'],
        createdBy: 'system',
      },
      {
        name: 'Overtime Pay Compliance',
        description: 'Ensure proper overtime compensation according to FLSA',
        type: ComplianceType.WAGE_HOUR,
        regulatoryBody: RegulatoryBody.DOL,
        applicableRoles: ['non-exempt'],
        applicableDepartments: ['all'],
        requirementText: 'Pay overtime at 1.5x regular rate for hours worked over 40 in a workweek',
        consequences: 'Back pay, liquidated damages, civil penalties up to $2,374 per violation',
        frequency: 'weekly',
        autoCheck: true,
        checkLogic: 'weekly_hours > 40 AND overtime_rate < 1.5 * regular_rate',
        threshold: {
          warning: 1,
          violation: 0,
          unit: 'hours_unpaid_overtime'
        },
        isActive: true,
        effectiveDate: new Date('2024-01-01'),
        nextCheckDate: new Date('2025-01-01'),
        tags: ['overtime', 'flsa', 'wages'],
        relatedPolicies: ['overtime-policy', 'compensation-policy'],
        documentation: ['flsa-guidelines', 'overtime-calculations'],
        createdBy: 'system',
      },
      {
        name: 'I-9 Employment Verification',
        description: 'Verify employment eligibility within 3 business days',
        type: ComplianceType.LABOR_LAW,
        regulatoryBody: RegulatoryBody.DOL,
        applicableRoles: ['all'],
        applicableDepartments: ['all'],
        requirementText: 'Complete Form I-9 within 3 business days of employee start date',
        consequences: 'Fines from $252 to $2,516 per form depending on violation type',
        frequency: 'as_needed',
        autoCheck: true,
        checkLogic: 'days_since_start_date > 3 AND i9_status != completed',
        threshold: {
          warning: 2,
          violation: 3,
          unit: 'business_days'
        },
        isActive: true,
        effectiveDate: new Date('2024-01-01'),
        nextCheckDate: new Date('2025-01-01'),
        tags: ['i9', 'employment-verification', 'immigration'],
        relatedPolicies: ['hiring-policy', 'background-check-policy'],
        documentation: ['i9-form', 'acceptable-documents-list'],
        createdBy: 'system',
      },
      {
        name: 'Sexual Harassment Training',
        description: 'Annual sexual harassment prevention training',
        type: ComplianceType.LABOR_LAW,
        regulatoryBody: RegulatoryBody.STATE_LABOR,
        applicableRoles: ['all'],
        applicableDepartments: ['all'],
        requirementText: 'All employees must complete sexual harassment prevention training annually',
        consequences: 'Increased liability in harassment claims, potential fines',
        frequency: 'annually',
        autoCheck: true,
        checkLogic: 'training_completion_date < (current_date - 365_days)',
        threshold: {
          warning: 30,
          violation: 0,
          unit: 'days_overdue'
        },
        isActive: true,
        effectiveDate: new Date('2024-01-01'),
        nextCheckDate: new Date('2025-01-01'),
        tags: ['training', 'harassment', 'mandatory'],
        relatedPolicies: ['anti-harassment-policy', 'training-policy'],
        documentation: ['training-curriculum', 'completion-certificates'],
        createdBy: 'system',
      },
      {
        name: 'FMLA Leave Compliance',
        description: 'Proper administration of Family and Medical Leave Act',
        type: ComplianceType.FMLA,
        regulatoryBody: RegulatoryBody.DOL,
        applicableRoles: ['eligible_employees'],
        applicableDepartments: ['all'],
        requirementText: 'Provide up to 12 weeks unpaid leave for eligible employees',
        consequences: 'Back pay, benefits, liquidated damages, civil penalties',
        frequency: 'as_needed',
        autoCheck: true,
        checkLogic: 'fmla_request_denied AND employee_eligible = true',
        threshold: {
          warning: 1,
          violation: 0,
          unit: 'improper_denials'
        },
        isActive: true,
        effectiveDate: new Date('2024-01-01'),
        nextCheckDate: new Date('2025-01-01'),
        tags: ['fmla', 'leave', 'benefits'],
        relatedPolicies: ['fmla-policy', 'leave-policy'],
        documentation: ['fmla-guidelines', 'eligibility-criteria'],
        createdBy: 'system',
      }
    ];

    defaultRules.forEach(rule => {
      const complianceRule: ComplianceRule = {
        id: this.generateId('rule'),
        ...rule,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.complianceRules.set(complianceRule.id, complianceRule);
    });
  }

  private createSampleData(): void {
    // Create sample violations for demo
    const sampleViolations: Omit<ComplianceViolation, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        ruleId: Array.from(this.complianceRules.keys())[0],
        ruleName: 'Overtime Pay Compliance',
        employeeId: 'emp001',
        employeeName: 'John Doe',
        departmentId: 'dept001',
        departmentName: 'Operations',
        violationType: ComplianceType.WAGE_HOUR,
        severity: AuditLevel.HIGH,
        status: ComplianceStatus.REQUIRES_ACTION,
        description: 'Employee worked 45 hours but was not paid overtime for 5 hours',
        detectedAt: new Date(),
        detectedBy: 'system',
        dueDate: addDays(new Date(), 7),
        evidenceFiles: ['timesheet-week-ending-092225.pdf'],
        correctiveActions: [],
        riskAssessment: {
          financialImpact: 2500,
          reputationalRisk: AuditLevel.MEDIUM,
          legalRisk: AuditLevel.HIGH,
          operationalImpact: AuditLevel.LOW,
        },
        notificationsSent: ['hr@university.edu', 'manager@university.edu'],
        escalationLevel: 1,
        recurrence: false,
        relatedViolations: [],
      },
      {
        ruleId: Array.from(this.complianceRules.keys())[2],
        ruleName: 'I-9 Employment Verification',
        employeeId: 'emp002',
        employeeName: 'Jane Smith',
        departmentId: 'dept002',
        departmentName: 'Engineering',
        violationType: ComplianceType.LABOR_LAW,
        severity: AuditLevel.CRITICAL,
        status: ComplianceStatus.PENDING_REVIEW,
        description: 'I-9 form not completed within 3 business days of start date',
        detectedAt: new Date(),
        detectedBy: 'hr_specialist',
        dueDate: addDays(new Date(), 1),
        evidenceFiles: [],
        correctiveActions: [],
        riskAssessment: {
          financialImpact: 2516,
          reputationalRisk: AuditLevel.HIGH,
          legalRisk: AuditLevel.CRITICAL,
          operationalImpact: AuditLevel.MEDIUM,
        },
        notificationsSent: ['hr@university.edu'],
        escalationLevel: 2,
        recurrence: false,
        relatedViolations: [],
      }
    ];

    sampleViolations.forEach(violation => {
      const complianceViolation: ComplianceViolation = {
        id: this.generateId('violation'),
        ...violation,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.complianceViolations.set(complianceViolation.id, complianceViolation);
    });

    // Create sample audit trails
    this.createSampleAuditTrails();
  }

  private createSampleAuditTrails(): void {
    const sampleTrails: Omit<AuditTrail, 'id' | 'timestamp'>[] = [
      {
        entityType: 'Employee',
        entityId: 'emp001',
        action: 'SALARY_CHANGE',
        field: 'annualSalary',
        oldValue: 75000,
        newValue: 80000,
        performedBy: 'hr001',
        performedByName: 'HR Manager',
        ipAddress: '192.168.1.100',
        reason: 'Annual merit increase',
        riskLevel: AuditLevel.MEDIUM,
        complianceImpact: true,
        tags: ['salary', 'compensation', 'merit'],
        metadata: { approvalId: 'appr001', effectiveDate: '2024-01-01' },
      },
      {
        entityType: 'Employee',
        entityId: 'emp002',
        action: 'TERMINATION',
        field: 'status',
        oldValue: 'active',
        newValue: 'terminated',
        performedBy: 'mgr001',
        performedByName: 'Department Manager',
        ipAddress: '192.168.1.101',
        reason: 'Voluntary resignation',
        approvedBy: 'hr001',
        riskLevel: AuditLevel.LOW,
        complianceImpact: true,
        tags: ['termination', 'voluntary', 'resignation'],
        metadata: { lastWorkDate: '2024-09-20', exitInterviewCompleted: true },
      }
    ];

    sampleTrails.forEach(trail => {
      const auditTrail: AuditTrail = {
        id: this.generateId('audit'),
        ...trail,
        timestamp: new Date(),
      };
      this.auditTrails.set(auditTrail.id, auditTrail);
    });
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Compliance Rule Management
  async createComplianceRule(ruleData: Omit<ComplianceRule, 'id' | 'createdAt' | 'updatedAt'>): Promise<ComplianceRule> {
    try {
      const rule: ComplianceRule = {
        id: this.generateId('rule'),
        ...ruleData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.complianceRules.set(rule.id, rule);
      this.logger.log(`Compliance rule created: ${rule.name}`);
      return rule;
    } catch (error) {
      this.logger.error(`Failed to create compliance rule: ${error.message}`);
      throw error;
    }
  }

  async getComplianceRules(filters?: {
    type?: ComplianceType;
    isActive?: boolean;
    regulatoryBody?: RegulatoryBody;
  }): Promise<ComplianceRule[]> {
    let rules = Array.from(this.complianceRules.values());

    if (filters?.type) {
      rules = rules.filter(rule => rule.type === filters.type);
    }
    if (filters?.isActive !== undefined) {
      rules = rules.filter(rule => rule.isActive === filters.isActive);
    }
    if (filters?.regulatoryBody) {
      rules = rules.filter(rule => rule.regulatoryBody === filters.regulatoryBody);
    }

    return rules.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  // Violation Management
  async createViolation(violationData: Omit<ComplianceViolation, 'id' | 'createdAt' | 'updatedAt'>): Promise<ComplianceViolation> {
    try {
      const violation: ComplianceViolation = {
        id: this.generateId('violation'),
        ...violationData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      this.complianceViolations.set(violation.id, violation);
      
      // Auto-create corrective actions based on severity
      await this.createDefaultCorrectiveActions(violation);
      
      this.logger.log(`Compliance violation created: ${violation.id}`);
      return violation;
    } catch (error) {
      this.logger.error(`Failed to create violation: ${error.message}`);
      throw error;
    }
  }

  async getViolations(filters?: {
    status?: ComplianceStatus;
    severity?: AuditLevel;
    type?: ComplianceType;
    departmentId?: string;
    employeeId?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<ComplianceViolation[]> {
    let violations = Array.from(this.complianceViolations.values());

    if (filters?.status) {
      violations = violations.filter(v => v.status === filters.status);
    }
    if (filters?.severity) {
      violations = violations.filter(v => v.severity === filters.severity);
    }
    if (filters?.type) {
      violations = violations.filter(v => v.violationType === filters.type);
    }
    if (filters?.departmentId) {
      violations = violations.filter(v => v.departmentId === filters.departmentId);
    }
    if (filters?.employeeId) {
      violations = violations.filter(v => v.employeeId === filters.employeeId);
    }
    if (filters?.startDate) {
      violations = violations.filter(v => v.detectedAt >= filters.startDate);
    }
    if (filters?.endDate) {
      violations = violations.filter(v => v.detectedAt <= filters.endDate);
    }

    return violations.sort((a, b) => b.detectedAt.getTime() - a.detectedAt.getTime());
  }

  async resolveViolation(violationId: string, resolutionData: {
    resolvedBy: string;
    resolutionNotes: string;
    preventiveActions?: string[];
  }): Promise<ComplianceViolation> {
    const violation = this.complianceViolations.get(violationId);
    if (!violation) {
      throw new NotFoundException('Violation not found');
    }

    violation.status = ComplianceStatus.RESOLVED;
    violation.resolvedAt = new Date();
    violation.resolvedBy = resolutionData.resolvedBy;
    violation.resolutionNotes = resolutionData.resolutionNotes;
    violation.updatedAt = new Date();

    this.complianceViolations.set(violationId, violation);
    this.logger.log(`Violation resolved: ${violationId}`);
    return violation;
  }

  // Corrective Action Management
  private async createDefaultCorrectiveActions(violation: ComplianceViolation): Promise<void> {
    const actions: Omit<CorrectiveAction, 'id' | 'createdAt' | 'updatedAt'>[] = [];

    switch (violation.violationType) {
      case ComplianceType.WAGE_HOUR:
        actions.push({
          violationId: violation.id,
          action: 'CALCULATE_BACK_PAY',
          description: 'Calculate and process back pay for unpaid overtime',
          assignedTo: 'payroll_manager',
          dueDate: addDays(new Date(), 7),
          status: 'pending',
          priority: AuditLevel.HIGH,
          estimatedCost: violation.riskAssessment.financialImpact,
          followUpRequired: true,
          followUpDate: addDays(new Date(), 14),
        });
        break;
      case ComplianceType.LABOR_LAW:
        actions.push({
          violationId: violation.id,
          action: 'COMPLETE_I9_VERIFICATION',
          description: 'Complete missing I-9 employment verification form',
          assignedTo: 'hr_specialist',
          dueDate: addDays(new Date(), 1),
          status: 'pending',
          priority: AuditLevel.CRITICAL,
          followUpRequired: false,
        });
        break;
    }

    for (const actionData of actions) {
      const action: CorrectiveAction = {
        id: this.generateId('action'),
        ...actionData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.correctiveActions.set(action.id, action);
    }
  }

  // Audit Trail Management
  async logAuditTrail(trailData: Omit<AuditTrail, 'id' | 'timestamp'>): Promise<AuditTrail> {
    try {
      const audit: AuditTrail = {
        id: this.generateId('audit'),
        ...trailData,
        timestamp: new Date(),
      };

      this.auditTrails.set(audit.id, audit);
      
      // Check for compliance impact
      if (audit.complianceImpact) {
        await this.checkComplianceRules(audit);
      }

      return audit;
    } catch (error) {
      this.logger.error(`Failed to log audit trail: ${error.message}`);
      throw error;
    }
  }

  async getAuditTrails(filters?: {
    entityType?: string;
    entityId?: string;
    action?: string;
    performedBy?: string;
    riskLevel?: AuditLevel;
    startDate?: Date;
    endDate?: Date;
    complianceImpact?: boolean;
  }): Promise<AuditTrail[]> {
    let trails = Array.from(this.auditTrails.values());

    if (filters?.entityType) {
      trails = trails.filter(t => t.entityType === filters.entityType);
    }
    if (filters?.entityId) {
      trails = trails.filter(t => t.entityId === filters.entityId);
    }
    if (filters?.action) {
      trails = trails.filter(t => t.action === filters.action);
    }
    if (filters?.performedBy) {
      trails = trails.filter(t => t.performedBy === filters.performedBy);
    }
    if (filters?.riskLevel) {
      trails = trails.filter(t => t.riskLevel === filters.riskLevel);
    }
    if (filters?.startDate) {
      trails = trails.filter(t => t.timestamp >= filters.startDate);
    }
    if (filters?.endDate) {
      trails = trails.filter(t => t.timestamp <= filters.endDate);
    }
    if (filters?.complianceImpact !== undefined) {
      trails = trails.filter(t => t.complianceImpact === filters.complianceImpact);
    }

    return trails.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  // Compliance Checking
  private async checkComplianceRules(audit: AuditTrail): Promise<void> {
    const applicableRules = Array.from(this.complianceRules.values())
      .filter(rule => rule.isActive && rule.autoCheck);

    for (const rule of applicableRules) {
      try {
        const isViolation = await this.evaluateRule(rule, audit);
        if (isViolation) {
          await this.createViolation({
            ruleId: rule.id,
            ruleName: rule.name,
            employeeId: audit.entityType === 'Employee' ? audit.entityId : undefined,
            employeeName: audit.entityType === 'Employee' ? 'Employee Name' : undefined,
            violationType: rule.type,
            severity: this.determineSeverity(rule, audit),
            status: ComplianceStatus.REQUIRES_ACTION,
            description: `Automatic violation detected: ${rule.description}`,
            detectedAt: new Date(),
            detectedBy: 'system',
            evidenceFiles: [],
            correctiveActions: [],
            riskAssessment: {
              financialImpact: this.estimateFinancialImpact(rule),
              reputationalRisk: AuditLevel.MEDIUM,
              legalRisk: AuditLevel.HIGH,
              operationalImpact: AuditLevel.LOW,
            },
            notificationsSent: [],
            escalationLevel: 0,
            recurrence: false,
            relatedViolations: [],
          });
        }
      } catch (error) {
        this.logger.error(`Failed to evaluate rule ${rule.id}: ${error.message}`);
      }
    }
  }

  private async evaluateRule(rule: ComplianceRule, audit: AuditTrail): Promise<boolean> {
    // Simplified rule evaluation logic - in real implementation, this would be more sophisticated
    switch (rule.type) {
      case ComplianceType.WAGE_HOUR:
        return audit.action === 'SALARY_CHANGE' && !audit.approvedBy;
      case ComplianceType.LABOR_LAW:
        return audit.action === 'EMPLOYEE_HIRED' && audit.metadata?.i9Status !== 'completed';
      default:
        return false;
    }
  }

  private determineSeverity(rule: ComplianceRule, audit: AuditTrail): AuditLevel {
    // Logic to determine severity based on rule and audit context
    if (rule.type === ComplianceType.WAGE_HOUR) return AuditLevel.HIGH;
    if (rule.type === ComplianceType.EEOC) return AuditLevel.CRITICAL;
    return AuditLevel.MEDIUM;
  }

  private estimateFinancialImpact(rule: ComplianceRule): number {
    // Estimate financial impact based on rule type
    switch (rule.type) {
      case ComplianceType.WAGE_HOUR:
        return 5000;
      case ComplianceType.EEOC:
        return 25000;
      case ComplianceType.OSHA:
        return 15000;
      default:
        return 1000;
    }
  }

  // Report Generation
  async generateComplianceReport(reportType: ReportType, parameters: {
    startDate: Date;
    endDate: Date;
    departments?: string[];
    complianceTypes?: ComplianceType[];
    includeResolved?: boolean;
    generatedBy: string;
  }): Promise<ComplianceReport> {
    try {
      const report: ComplianceReport = {
        id: this.generateId('report'),
        reportType,
        title: this.getReportTitle(reportType),
        description: this.getReportDescription(reportType),
        period: {
          startDate: parameters.startDate,
          endDate: parameters.endDate,
        },
        scope: {
          departments: parameters.departments || [],
          employees: [],
          complianceTypes: parameters.complianceTypes || [],
        },
        generatedBy: parameters.generatedBy,
        generatedAt: new Date(),
        status: 'generating',
        data: {},
        summary: {
          totalEmployees: 0,
          compliantCount: 0,
          violationCount: 0,
          pendingReviewCount: 0,
          riskScore: 0,
          recommendations: [],
        },
        charts: [],
        attachments: [],
        distributionList: [],
        confidentialityLevel: 'internal',
        retentionPeriod: 7,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Generate report data based on type
      await this.populateReportData(report, parameters);
      
      report.status = 'completed';
      this.complianceReports.set(report.id, report);
      
      this.logger.log(`Compliance report generated: ${report.id}`);
      return report;
    } catch (error) {
      this.logger.error(`Failed to generate compliance report: ${error.message}`);
      throw error;
    }
  }

  private getReportTitle(reportType: ReportType): string {
    const titles = {
      [ReportType.EEO1]: 'EEO-1 Workforce Analysis Report',
      [ReportType.WAGE_HOUR_SUMMARY]: 'Wage and Hour Compliance Summary',
      [ReportType.AUDIT_TRAIL]: 'Compliance Audit Trail Report',
      [ReportType.TRAINING_COMPLIANCE]: 'Training Compliance Report',
      [ReportType.PAY_EQUITY]: 'Pay Equity Analysis Report',
    };
    return titles[reportType] || `${reportType} Compliance Report`;
  }

  private getReportDescription(reportType: ReportType): string {
    const descriptions = {
      [ReportType.EEO1]: 'Demographic breakdown of workforce for EEOC reporting',
      [ReportType.WAGE_HOUR_SUMMARY]: 'Analysis of overtime, minimum wage, and hour compliance',
      [ReportType.AUDIT_TRAIL]: 'Detailed audit trail of compliance-related activities',
      [ReportType.TRAINING_COMPLIANCE]: 'Status of mandatory compliance training completion',
      [ReportType.PAY_EQUITY]: 'Analysis of compensation equity across demographics',
    };
    return descriptions[reportType] || `Compliance report for ${reportType}`;
  }

  private async populateReportData(report: ComplianceReport, parameters: any): Promise<void> {
    // Get relevant violations for the period
    const violations = await this.getViolations({
      startDate: parameters.startDate,
      endDate: parameters.endDate,
    });

    report.summary.violationCount = violations.length;
    report.summary.compliantCount = 100 - violations.length; // Simplified
    report.summary.pendingReviewCount = violations.filter(v => v.status === ComplianceStatus.PENDING_REVIEW).length;
    report.summary.riskScore = this.calculateRiskScore(violations);
    report.summary.recommendations = this.generateRecommendations(violations);

    // Generate charts
    report.charts = [
      {
        id: 'violations-by-type',
        title: 'Violations by Compliance Type',
        type: 'pie',
        data: this.getViolationsByType(violations),
        labels: Object.values(ComplianceType),
        colors: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
      },
      {
        id: 'trend-analysis',
        title: 'Compliance Trend Analysis',
        type: 'line',
        data: this.getTrendData(parameters.startDate, parameters.endDate),
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        colors: ['#36A2EB'],
      }
    ];

    report.data = {
      violations,
      summary: report.summary,
      detailedAnalysis: this.generateDetailedAnalysis(violations),
    };
  }

  private calculateRiskScore(violations: ComplianceViolation[]): number {
    if (violations.length === 0) return 100;
    
    const totalRisk = violations.reduce((sum, v) => {
      const riskValue = {
        [AuditLevel.LOW]: 1,
        [AuditLevel.MEDIUM]: 2,
        [AuditLevel.HIGH]: 3,
        [AuditLevel.CRITICAL]: 4,
      }[v.severity];
      return sum + riskValue;
    }, 0);

    const maxRisk = violations.length * 4;
    return Math.max(0, 100 - (totalRisk / maxRisk) * 100);
  }

  private generateRecommendations(violations: ComplianceViolation[]): string[] {
    const recommendations = [];
    
    if (violations.some(v => v.violationType === ComplianceType.WAGE_HOUR)) {
      recommendations.push('Implement automated overtime tracking system');
    }
    if (violations.some(v => v.violationType === ComplianceType.LABOR_LAW)) {
      recommendations.push('Enhance new hire onboarding process');
    }
    if (violations.some(v => v.severity === AuditLevel.CRITICAL)) {
      recommendations.push('Establish escalation procedures for critical violations');
    }

    return recommendations;
  }

  private getViolationsByType(violations: ComplianceViolation[]): number[] {
    const typeCount = {};
    Object.values(ComplianceType).forEach(type => {
      typeCount[type] = violations.filter(v => v.violationType === type).length;
    });
    return Object.values(typeCount);
  }

  private getTrendData(startDate: Date, endDate: Date): number[] {
    // Simplified trend data generation
    return [85, 78, 82, 88, 91, 89];
  }

  private generateDetailedAnalysis(violations: ComplianceViolation[]): any {
    return {
      bySeverity: {
        critical: violations.filter(v => v.severity === AuditLevel.CRITICAL).length,
        high: violations.filter(v => v.severity === AuditLevel.HIGH).length,
        medium: violations.filter(v => v.severity === AuditLevel.MEDIUM).length,
        low: violations.filter(v => v.severity === AuditLevel.LOW).length,
      },
      byStatus: {
        pending: violations.filter(v => v.status === ComplianceStatus.PENDING_REVIEW).length,
        requiresAction: violations.filter(v => v.status === ComplianceStatus.REQUIRES_ACTION).length,
        resolved: violations.filter(v => v.status === ComplianceStatus.RESOLVED).length,
      },
      topRisks: violations
        .sort((a, b) => b.riskAssessment.financialImpact - a.riskAssessment.financialImpact)
        .slice(0, 5)
        .map(v => ({
          id: v.id,
          description: v.description,
          financialImpact: v.riskAssessment.financialImpact,
          severity: v.severity,
        })),
    };
  }

  // Dashboard and Metrics
  async getComplianceMetrics(period: { startDate: Date; endDate: Date }): Promise<ComplianceMetrics> {
    const violations = await this.getViolations({
      startDate: period.startDate,
      endDate: period.endDate,
    });

    const overallScore = this.calculateRiskScore(violations);
    
    const byType = {};
    Object.values(ComplianceType).forEach(type => {
      const typeViolations = violations.filter(v => v.violationType === type);
      byType[type] = {
        score: this.calculateRiskScore(typeViolations),
        violationCount: typeViolations.length,
        riskLevel: this.getOverallRiskLevel(typeViolations),
      };
    });

    return {
      period,
      overallScore,
      byType,
      trends: this.generateTrends(period),
      topViolations: this.getTopViolations(violations),
      departmentScores: this.getDepartmentScores(violations),
      actionItems: this.getActionItems(violations),
    };
  }

  private getOverallRiskLevel(violations: ComplianceViolation[]): AuditLevel {
    if (violations.some(v => v.severity === AuditLevel.CRITICAL)) return AuditLevel.CRITICAL;
    if (violations.some(v => v.severity === AuditLevel.HIGH)) return AuditLevel.HIGH;
    if (violations.some(v => v.severity === AuditLevel.MEDIUM)) return AuditLevel.MEDIUM;
    return AuditLevel.LOW;
  }

  private generateTrends(period: { startDate: Date; endDate: Date }): any[] {
    // Simplified trend generation
    return [
      { month: 'Jan', score: 85, violations: 12 },
      { month: 'Feb', score: 88, violations: 8 },
      { month: 'Mar', score: 82, violations: 15 },
      { month: 'Apr', score: 91, violations: 5 },
      { month: 'May', score: 89, violations: 7 },
      { month: 'Jun', score: 93, violations: 3 },
    ];
  }

  private getTopViolations(violations: ComplianceViolation[]): any[] {
    const ruleCount = {};
    violations.forEach(v => {
      if (!ruleCount[v.ruleName]) {
        ruleCount[v.ruleName] = { count: 0, severity: v.severity };
      }
      ruleCount[v.ruleName].count++;
    });

    return Object.entries(ruleCount)
      .map(([rule, data]: [string, any]) => ({
        rule,
        count: data.count,
        severity: data.severity,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  private getDepartmentScores(violations: ComplianceViolation[]): any[] {
    const deptViolations = {};
    violations.forEach(v => {
      if (v.departmentName) {
        if (!deptViolations[v.departmentName]) {
          deptViolations[v.departmentName] = [];
        }
        deptViolations[v.departmentName].push(v);
      }
    });

    return Object.entries(deptViolations).map(([dept, viols]: [string, any[]]) => ({
      department: dept,
      score: this.calculateRiskScore(viols),
      riskLevel: this.getOverallRiskLevel(viols),
    }));
  }

  private getActionItems(violations: ComplianceViolation[]): any[] {
    return violations
      .filter(v => v.status === ComplianceStatus.REQUIRES_ACTION)
      .map(v => ({
        priority: v.severity,
        description: v.description,
        dueDate: v.dueDate || addDays(new Date(), 7),
        assignee: 'Compliance Team',
      }))
      .slice(0, 10);
  }

  // System Methods
  async getSystemStats(): Promise<any> {
    const totalRules = this.complianceRules.size;
    const activeRules = Array.from(this.complianceRules.values()).filter(r => r.isActive).length;
    const totalViolations = this.complianceViolations.size;
    const openViolations = Array.from(this.complianceViolations.values())
      .filter(v => v.status !== ComplianceStatus.RESOLVED).length;
    const totalAudits = this.auditTrails.size;
    const totalReports = this.complianceReports.size;

    return {
      totalRules,
      activeRules,
      totalViolations,
      openViolations,
      totalAudits,
      totalReports,
      complianceScore: this.calculateRiskScore(Array.from(this.complianceViolations.values())),
      systemHealth: 'healthy',
      lastUpdated: new Date(),
    };
  }
}