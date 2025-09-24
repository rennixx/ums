import { 
  IsString, 
  IsNotEmpty, 
  IsOptional, 
  IsEmail, 
  IsEnum, 
  IsDateString, 
  IsNumber, 
  IsBoolean, 
  IsArray, 
  IsObject, 
  ValidateNested, 
  Min, 
  Max, 
  Length,
  IsUUID,
  ArrayMinSize,
  IsJSON,
  IsPositive,
  IsInt
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { 
  ComplianceType, 
  ComplianceStatus, 
  ReportType, 
  AuditLevel, 
  RegulatoryBody 
} from '../services/compliance-reporting.service';

// Base DTOs
export class CreateComplianceRuleDto {
  @ApiProperty({ description: 'Name of the compliance rule' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: 'Detailed description of the compliance rule' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 1000)
  description: string;

  @ApiProperty({ enum: ComplianceType, description: 'Type of compliance rule' })
  @IsEnum(ComplianceType)
  type: ComplianceType;

  @ApiProperty({ enum: RegulatoryBody, description: 'Regulatory body that enforces this rule' })
  @IsEnum(RegulatoryBody)
  regulatoryBody: RegulatoryBody;

  @ApiProperty({ type: [String], description: 'Roles this rule applies to' })
  @IsArray()
  @IsString({ each: true })
  applicableRoles: string[];

  @ApiProperty({ type: [String], description: 'Departments this rule applies to' })
  @IsArray()
  @IsString({ each: true })
  applicableDepartments: string[];

  @ApiProperty({ description: 'Legal requirement text' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 2000)
  requirementText: string;

  @ApiProperty({ description: 'Consequences of non-compliance' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 1000)
  consequences: string;

  @ApiProperty({ 
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'annually', 'as_needed'],
    description: 'How often this rule should be checked'
  })
  @IsEnum(['daily', 'weekly', 'monthly', 'quarterly', 'annually', 'as_needed'])
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually' | 'as_needed';

  @ApiProperty({ description: 'Whether automatic checking is enabled' })
  @IsBoolean()
  autoCheck: boolean;

  @ApiProperty({ description: 'Logic for automatic compliance checking' })
  @IsString()
  @IsNotEmpty()
  checkLogic: string;

  @ApiProperty({ 
    type: 'object',
    properties: {
      warning: { type: 'number' },
      violation: { type: 'number' },
      unit: { type: 'string' }
    },
    description: 'Threshold values for warnings and violations'
  })
  @IsObject()
  @ValidateNested()
  @Type(() => ThresholdDto)
  threshold: ThresholdDto;

  @ApiProperty({ description: 'Whether the rule is currently active' })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({ description: 'Date when the rule becomes effective' })
  @IsDateString()
  effectiveDate: string;

  @ApiPropertyOptional({ description: 'Date when the rule expires' })
  @IsOptional()
  @IsDateString()
  expiryDate?: string;

  @ApiProperty({ description: 'Next scheduled check date' })
  @IsDateString()
  nextCheckDate: string;

  @ApiProperty({ type: [String], description: 'Tags for categorization' })
  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @ApiProperty({ type: [String], description: 'Related policy document IDs' })
  @IsArray()
  @IsString({ each: true })
  relatedPolicies: string[];

  @ApiProperty({ type: [String], description: 'Supporting documentation' })
  @IsArray()
  @IsString({ each: true })
  documentation: string[];

  @ApiProperty({ description: 'User ID who created the rule' })
  @IsString()
  @IsNotEmpty()
  createdBy: string;
}

export class ThresholdDto {
  @ApiProperty({ description: 'Warning threshold value' })
  @IsNumber()
  @Min(0)
  warning: number;

  @ApiProperty({ description: 'Violation threshold value' })
  @IsNumber()
  @Min(0)
  violation: number;

  @ApiProperty({ description: 'Unit of measurement for thresholds' })
  @IsString()
  @IsNotEmpty()
  unit: string;
}

export class UpdateComplianceRuleDto {
  @ApiPropertyOptional({ description: 'Name of the compliance rule' })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  name?: string;

  @ApiPropertyOptional({ description: 'Detailed description of the compliance rule' })
  @IsOptional()
  @IsString()
  @Length(1, 1000)
  description?: string;

  @ApiPropertyOptional({ description: 'Legal requirement text' })
  @IsOptional()
  @IsString()
  @Length(1, 2000)
  requirementText?: string;

  @ApiPropertyOptional({ description: 'Consequences of non-compliance' })
  @IsOptional()
  @IsString()
  @Length(1, 1000)
  consequences?: string;

  @ApiPropertyOptional({ description: 'Whether the rule is currently active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Whether automatic checking is enabled' })
  @IsOptional()
  @IsBoolean()
  autoCheck?: boolean;

  @ApiPropertyOptional({ description: 'Logic for automatic compliance checking' })
  @IsOptional()
  @IsString()
  checkLogic?: string;

  @ApiPropertyOptional({ type: [String], description: 'Tags for categorization' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: 'User ID who updated the rule' })
  @IsString()
  @IsNotEmpty()
  updatedBy: string;
}

export class CreateComplianceViolationDto {
  @ApiProperty({ description: 'ID of the compliance rule that was violated' })
  @IsString()
  @IsNotEmpty()
  ruleId: string;

  @ApiProperty({ description: 'Name of the compliance rule' })
  @IsString()
  @IsNotEmpty()
  ruleName: string;

  @ApiPropertyOptional({ description: 'Employee ID involved in the violation' })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ description: 'Employee name involved in the violation' })
  @IsOptional()
  @IsString()
  employeeName?: string;

  @ApiPropertyOptional({ description: 'Department ID where violation occurred' })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Department name where violation occurred' })
  @IsOptional()
  @IsString()
  departmentName?: string;

  @ApiProperty({ enum: ComplianceType, description: 'Type of compliance violation' })
  @IsEnum(ComplianceType)
  violationType: ComplianceType;

  @ApiProperty({ enum: AuditLevel, description: 'Severity level of the violation' })
  @IsEnum(AuditLevel)
  severity: AuditLevel;

  @ApiProperty({ enum: ComplianceStatus, description: 'Current status of the violation' })
  @IsEnum(ComplianceStatus)
  status: ComplianceStatus;

  @ApiProperty({ description: 'Detailed description of the violation' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 2000)
  description: string;

  @ApiProperty({ description: 'User ID who detected the violation' })
  @IsString()
  @IsNotEmpty()
  detectedBy: string;

  @ApiPropertyOptional({ description: 'Due date for resolution' })
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  @ApiProperty({ type: [String], description: 'Evidence file attachments' })
  @IsArray()
  @IsString({ each: true })
  evidenceFiles: string[];

  @ApiProperty({ 
    type: 'object',
    properties: {
      financialImpact: { type: 'number' },
      reputationalRisk: { enum: Object.values(AuditLevel) },
      legalRisk: { enum: Object.values(AuditLevel) },
      operationalImpact: { enum: Object.values(AuditLevel) }
    },
    description: 'Risk assessment for the violation'
  })
  @IsObject()
  @ValidateNested()
  @Type(() => RiskAssessmentDto)
  riskAssessment: RiskAssessmentDto;

  @ApiProperty({ type: [String], description: 'Email addresses notified about the violation' })
  @IsArray()
  @IsEmail({}, { each: true })
  notificationsSent: string[];

  @ApiProperty({ description: 'Current escalation level', minimum: 0, maximum: 5 })
  @IsNumber()
  @IsInt()
  @Min(0)
  @Max(5)
  escalationLevel: number;

  @ApiProperty({ description: 'Whether this is a recurring violation' })
  @IsBoolean()
  recurrence: boolean;

  @ApiProperty({ type: [String], description: 'IDs of related violations' })
  @IsArray()
  @IsString({ each: true })
  relatedViolations: string[];
}

export class RiskAssessmentDto {
  @ApiProperty({ description: 'Estimated financial impact in dollars' })
  @IsNumber()
  @Min(0)
  financialImpact: number;

  @ApiProperty({ enum: AuditLevel, description: 'Reputational risk level' })
  @IsEnum(AuditLevel)
  reputationalRisk: AuditLevel;

  @ApiProperty({ enum: AuditLevel, description: 'Legal risk level' })
  @IsEnum(AuditLevel)
  legalRisk: AuditLevel;

  @ApiProperty({ enum: AuditLevel, description: 'Operational impact level' })
  @IsEnum(AuditLevel)
  operationalImpact: AuditLevel;
}

export class ResolveViolationDto {
  @ApiProperty({ description: 'User ID who resolved the violation' })
  @IsString()
  @IsNotEmpty()
  resolvedBy: string;

  @ApiProperty({ description: 'Detailed notes on how the violation was resolved' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 2000)
  resolutionNotes: string;

  @ApiPropertyOptional({ type: [String], description: 'Preventive actions taken' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  preventiveActions?: string[];
}

export class CreateCorrectiveActionDto {
  @ApiProperty({ description: 'ID of the violation this action addresses' })
  @IsString()
  @IsNotEmpty()
  violationId: string;

  @ApiProperty({ description: 'Type of corrective action' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  action: string;

  @ApiProperty({ description: 'Detailed description of the action' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 1000)
  description: string;

  @ApiProperty({ description: 'User ID assigned to complete this action' })
  @IsString()
  @IsNotEmpty()
  assignedTo: string;

  @ApiProperty({ description: 'Due date for completion' })
  @IsDateString()
  dueDate: string;

  @ApiProperty({ enum: AuditLevel, description: 'Priority level of the action' })
  @IsEnum(AuditLevel)
  priority: AuditLevel;

  @ApiPropertyOptional({ description: 'Estimated cost of the action' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  estimatedCost?: number;

  @ApiProperty({ description: 'Whether follow-up is required' })
  @IsBoolean()
  followUpRequired: boolean;

  @ApiPropertyOptional({ description: 'Follow-up date if required' })
  @IsOptional()
  @IsDateString()
  followUpDate?: string;
}

export class UpdateCorrectiveActionDto {
  @ApiPropertyOptional({ 
    enum: ['pending', 'in_progress', 'completed', 'overdue'],
    description: 'Status of the corrective action'
  })
  @IsOptional()
  @IsEnum(['pending', 'in_progress', 'completed', 'overdue'])
  status?: 'pending' | 'in_progress' | 'completed' | 'overdue';

  @ApiPropertyOptional({ description: 'Actual cost of the action' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  actualCost?: number;

  @ApiPropertyOptional({ description: 'Completion notes' })
  @IsOptional()
  @IsString()
  @Length(1, 1000)
  notes?: string;

  @ApiPropertyOptional({ description: 'User ID who completed the action' })
  @IsOptional()
  @IsString()
  completedBy?: string;

  @ApiProperty({ description: 'User ID who updated the action' })
  @IsString()
  @IsNotEmpty()
  updatedBy: string;
}

export class LogAuditTrailDto {
  @ApiProperty({ description: 'Type of entity being audited' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  entityType: string;

  @ApiProperty({ description: 'ID of the entity being audited' })
  @IsString()
  @IsNotEmpty()
  entityId: string;

  @ApiProperty({ description: 'Action performed on the entity' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  action: string;

  @ApiPropertyOptional({ description: 'Specific field that was changed' })
  @IsOptional()
  @IsString()
  field?: string;

  @ApiPropertyOptional({ description: 'Previous value before change' })
  @IsOptional()
  oldValue?: any;

  @ApiPropertyOptional({ description: 'New value after change' })
  @IsOptional()
  newValue?: any;

  @ApiProperty({ description: 'User ID who performed the action' })
  @IsString()
  @IsNotEmpty()
  performedBy: string;

  @ApiProperty({ description: 'Full name of user who performed the action' })
  @IsString()
  @IsNotEmpty()
  performedByName: string;

  @ApiPropertyOptional({ description: 'IP address of the user' })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({ description: 'User agent string' })
  @IsOptional()
  @IsString()
  userAgent?: string;

  @ApiPropertyOptional({ description: 'Session ID' })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiPropertyOptional({ description: 'Reason for the action' })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  reason?: string;

  @ApiPropertyOptional({ description: 'User ID who approved the action' })
  @IsOptional()
  @IsString()
  approvedBy?: string;

  @ApiProperty({ enum: AuditLevel, description: 'Risk level of the action' })
  @IsEnum(AuditLevel)
  riskLevel: AuditLevel;

  @ApiProperty({ description: 'Whether this action has compliance implications' })
  @IsBoolean()
  complianceImpact: boolean;

  @ApiProperty({ type: [String], description: 'Tags for categorization' })
  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @ApiPropertyOptional({ description: 'Additional metadata as JSON string' })
  @IsOptional()
  @IsObject()
  metadata?: any;
}

export class GenerateComplianceReportDto {
  @ApiProperty({ enum: ReportType, description: 'Type of compliance report to generate' })
  @IsEnum(ReportType)
  reportType: ReportType;

  @ApiProperty({ description: 'Start date for the report period' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'End date for the report period' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ type: [String], description: 'Department IDs to include in the report' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Employee IDs to include in the report' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employees?: string[];

  @ApiPropertyOptional({ enum: ComplianceType, isArray: true, description: 'Compliance types to include' })
  @IsOptional()
  @IsArray()
  @IsEnum(ComplianceType, { each: true })
  complianceTypes?: ComplianceType[];

  @ApiProperty({ description: 'Whether to include resolved violations' })
  @IsBoolean()
  includeResolved: boolean;

  @ApiProperty({ description: 'User ID generating the report' })
  @IsString()
  @IsNotEmpty()
  generatedBy: string;

  @ApiPropertyOptional({ type: [String], description: 'Email addresses for report distribution' })
  @IsOptional()
  @IsArray()
  @IsEmail({}, { each: true })
  distributionList?: string[];

  @ApiPropertyOptional({ 
    enum: ['public', 'internal', 'restricted', 'confidential'],
    description: 'Confidentiality level of the report'
  })
  @IsOptional()
  @IsEnum(['public', 'internal', 'restricted', 'confidential'])
  confidentialityLevel?: 'public' | 'internal' | 'restricted' | 'confidential';
}

export class CreateScheduledReportDto {
  @ApiProperty({ enum: ReportType, description: 'Type of report to schedule' })
  @IsEnum(ReportType)
  reportType: ReportType;

  @ApiProperty({ 
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'annually'],
    description: 'Frequency of the scheduled report'
  })
  @IsEnum(['daily', 'weekly', 'monthly', 'quarterly', 'annually'])
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';

  @ApiPropertyOptional({ description: 'Day of week for weekly reports (0=Sunday)', minimum: 0, maximum: 6 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek?: number;

  @ApiPropertyOptional({ description: 'Day of month for monthly reports', minimum: 1, maximum: 31 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(31)
  dayOfMonth?: number;

  @ApiProperty({ type: [String], description: 'Email addresses to receive the report' })
  @IsArray()
  @ArrayMinSize(1)
  @IsEmail({}, { each: true })
  recipients: string[];

  @ApiProperty({ description: 'Whether the scheduled report is active' })
  @IsBoolean()
  isActive: boolean;

  @ApiProperty({ description: 'Next scheduled generation date' })
  @IsDateString()
  nextScheduled: string;

  @ApiPropertyOptional({ description: 'Report generation parameters as JSON' })
  @IsOptional()
  @IsObject()
  parameters?: any;
}

export class UpdateScheduledReportDto {
  @ApiPropertyOptional({ 
    enum: ['daily', 'weekly', 'monthly', 'quarterly', 'annually'],
    description: 'Frequency of the scheduled report'
  })
  @IsOptional()
  @IsEnum(['daily', 'weekly', 'monthly', 'quarterly', 'annually'])
  frequency?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually';

  @ApiPropertyOptional({ type: [String], description: 'Email addresses to receive the report' })
  @IsOptional()
  @IsArray()
  @IsEmail({}, { each: true })
  recipients?: string[];

  @ApiPropertyOptional({ description: 'Whether the scheduled report is active' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ description: 'Next scheduled generation date' })
  @IsOptional()
  @IsDateString()
  nextScheduled?: string;

  @ApiPropertyOptional({ description: 'Report generation parameters as JSON' })
  @IsOptional()
  @IsObject()
  parameters?: any;
}

export class CreateComplianceTrainingDto {
  @ApiProperty({ description: 'Name of the compliance training' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: 'Detailed description of the training' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 1000)
  description: string;

  @ApiProperty({ enum: ComplianceType, description: 'Type of compliance this training covers' })
  @IsEnum(ComplianceType)
  type: ComplianceType;

  @ApiProperty({ 
    type: 'object',
    properties: {
      roles: { type: 'array', items: { type: 'string' } },
      departments: { type: 'array', items: { type: 'string' } },
      employmentTypes: { type: 'array', items: { type: 'string' } }
    },
    description: 'Who this training is required for'
  })
  @IsObject()
  @ValidateNested()
  @Type(() => TrainingRequiredForDto)
  requiredFor: TrainingRequiredForDto;

  @ApiProperty({ 
    enum: ['once', 'annually', 'bi-annually', 'quarterly'],
    description: 'How often this training must be completed'
  })
  @IsEnum(['once', 'annually', 'bi-annually', 'quarterly'])
  frequency: 'once' | 'annually' | 'bi-annually' | 'quarterly';

  @ApiProperty({ description: 'Duration of training in minutes' })
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(600)
  duration: number;

  @ApiProperty({ description: 'How long the training certification is valid (months)' })
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(60)
  expiryPeriod: number;

  @ApiProperty({ description: 'Minimum passing score as percentage', minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  @Max(100)
  passingScore: number;

  @ApiProperty({ description: 'Whether this training is mandatory' })
  @IsBoolean()
  mandatory: boolean;

  @ApiProperty({ description: 'Whether certification is required upon completion' })
  @IsBoolean()
  certificationRequired: boolean;
}

export class TrainingRequiredForDto {
  @ApiProperty({ type: [String], description: 'Roles required to take this training' })
  @IsArray()
  @IsString({ each: true })
  roles: string[];

  @ApiProperty({ type: [String], description: 'Departments required to take this training' })
  @IsArray()
  @IsString({ each: true })
  departments: string[];

  @ApiProperty({ type: [String], description: 'Employment types required to take this training' })
  @IsArray()
  @IsString({ each: true })
  employmentTypes: string[];
}

// Query DTOs
export class ComplianceRuleQueryDto {
  @ApiPropertyOptional({ enum: ComplianceType, description: 'Filter by compliance type' })
  @IsOptional()
  @IsEnum(ComplianceType)
  type?: ComplianceType;

  @ApiPropertyOptional({ description: 'Filter by active status' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  isActive?: boolean;

  @ApiPropertyOptional({ enum: RegulatoryBody, description: 'Filter by regulatory body' })
  @IsOptional()
  @IsEnum(RegulatoryBody)
  regulatoryBody?: RegulatoryBody;

  @ApiPropertyOptional({ description: 'Search in rule names and descriptions' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;

  @ApiPropertyOptional({ description: 'Page number for pagination', minimum: 1 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Number of items per page', minimum: 1, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number = 20;
}

export class ViolationQueryDto {
  @ApiPropertyOptional({ enum: ComplianceStatus, description: 'Filter by status' })
  @IsOptional()
  @IsEnum(ComplianceStatus)
  status?: ComplianceStatus;

  @ApiPropertyOptional({ enum: AuditLevel, description: 'Filter by severity' })
  @IsOptional()
  @IsEnum(AuditLevel)
  severity?: AuditLevel;

  @ApiPropertyOptional({ enum: ComplianceType, description: 'Filter by violation type' })
  @IsOptional()
  @IsEnum(ComplianceType)
  type?: ComplianceType;

  @ApiPropertyOptional({ description: 'Filter by department ID' })
  @IsOptional()
  @IsString()
  departmentId?: string;

  @ApiPropertyOptional({ description: 'Filter by employee ID' })
  @IsOptional()
  @IsString()
  employeeId?: string;

  @ApiPropertyOptional({ description: 'Start date for date range filter' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for date range filter' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Search in violation descriptions' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;

  @ApiPropertyOptional({ description: 'Page number for pagination', minimum: 1 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Number of items per page', minimum: 1, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number = 20;
}

export class AuditTrailQueryDto {
  @ApiPropertyOptional({ description: 'Filter by entity type' })
  @IsOptional()
  @IsString()
  entityType?: string;

  @ApiPropertyOptional({ description: 'Filter by entity ID' })
  @IsOptional()
  @IsString()
  entityId?: string;

  @ApiPropertyOptional({ description: 'Filter by action performed' })
  @IsOptional()
  @IsString()
  action?: string;

  @ApiPropertyOptional({ description: 'Filter by user who performed action' })
  @IsOptional()
  @IsString()
  performedBy?: string;

  @ApiPropertyOptional({ enum: AuditLevel, description: 'Filter by risk level' })
  @IsOptional()
  @IsEnum(AuditLevel)
  riskLevel?: AuditLevel;

  @ApiPropertyOptional({ description: 'Start date for date range filter' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for date range filter' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Filter by compliance impact' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  complianceImpact?: boolean;

  @ApiPropertyOptional({ description: 'Search in action descriptions and reasons' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  search?: string;

  @ApiPropertyOptional({ description: 'Page number for pagination', minimum: 1 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Number of items per page', minimum: 1, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number = 20;
}

export class ReportQueryDto {
  @ApiPropertyOptional({ enum: ReportType, description: 'Filter by report type' })
  @IsOptional()
  @IsEnum(ReportType)
  reportType?: ReportType;

  @ApiPropertyOptional({ 
    enum: ['generating', 'completed', 'error', 'approved', 'submitted'],
    description: 'Filter by report status'
  })
  @IsOptional()
  @IsEnum(['generating', 'completed', 'error', 'approved', 'submitted'])
  status?: 'generating' | 'completed' | 'error' | 'approved' | 'submitted';

  @ApiPropertyOptional({ description: 'Filter by user who generated the report' })
  @IsOptional()
  @IsString()
  generatedBy?: string;

  @ApiPropertyOptional({ description: 'Start date for date range filter' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for date range filter' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Page number for pagination', minimum: 1 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Number of items per page', minimum: 1, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number = 20;
}

export class ComplianceMetricsQueryDto {
  @ApiProperty({ description: 'Start date for metrics period' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'End date for metrics period' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ type: [String], description: 'Department IDs to include' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @ApiPropertyOptional({ enum: ComplianceType, isArray: true, description: 'Compliance types to include' })
  @IsOptional()
  @IsArray()
  @IsEnum(ComplianceType, { each: true })
  complianceTypes?: ComplianceType[];
}

// Response DTOs
export class ComplianceRuleResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ enum: ComplianceType })
  type: ComplianceType;

  @ApiProperty({ enum: RegulatoryBody })
  regulatoryBody: RegulatoryBody;

  @ApiProperty()
  isActive: boolean;

  @ApiProperty()
  effectiveDate: Date;

  @ApiProperty()
  nextCheckDate: Date;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

export class ViolationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  ruleName: string;

  @ApiProperty({ enum: ComplianceType })
  violationType: ComplianceType;

  @ApiProperty({ enum: AuditLevel })
  severity: AuditLevel;

  @ApiProperty({ enum: ComplianceStatus })
  status: ComplianceStatus;

  @ApiProperty()
  description: string;

  @ApiProperty()
  detectedAt: Date;

  @ApiProperty()
  employeeName?: string;

  @ApiProperty()
  departmentName?: string;
}

export class ComplianceMetricsResponseDto {
  @ApiProperty()
  overallScore: number;

  @ApiProperty()
  totalViolations: number;

  @ApiProperty()
  openViolations: number;

  @ApiProperty()
  criticalViolations: number;

  @ApiProperty()
  complianceRate: number;

  @ApiProperty()
  period: {
    startDate: Date;
    endDate: Date;
  };
}

export class SystemStatsResponseDto {
  @ApiProperty()
  totalRules: number;

  @ApiProperty()
  activeRules: number;

  @ApiProperty()
  totalViolations: number;

  @ApiProperty()
  openViolations: number;

  @ApiProperty()
  totalAudits: number;

  @ApiProperty()
  totalReports: number;

  @ApiProperty()
  complianceScore: number;

  @ApiProperty()
  systemHealth: string;

  @ApiProperty()
  lastUpdated: Date;
}