import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsDate,
  IsArray,
  IsOptional,
  IsUUID,
  IsEmail,
  IsPositive,
  Min,
  Max,
  Length,
  Matches,
  ValidateNested,
  IsObject,
  IsIn
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Enums
export enum RefundStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum RefundType {
  TUITION = 'tuition',
  FEES = 'fees',
  HOUSING = 'housing',
  MEAL_PLAN = 'meal_plan',
  PARKING = 'parking',
  TECHNOLOGY = 'technology',
  LABORATORY = 'laboratory',
  ACTIVITY = 'activity',
  OTHER = 'other'
}

export enum RefundReason {
  WITHDRAWAL = 'withdrawal',
  COURSE_CANCELLATION = 'course_cancellation',
  SCHEDULE_CHANGE = 'schedule_change',
  OVERPAYMENT = 'overpayment',
  DUPLICATE_PAYMENT = 'duplicate_payment',
  FINANCIAL_AID_ADJUSTMENT = 'financial_aid_adjustment',
  MEDICAL_WITHDRAWAL = 'medical_withdrawal',
  ADMINISTRATIVE_ERROR = 'administrative_error',
  SYSTEM_ERROR = 'system_error',
  OTHER = 'other'
}

export enum RefundMethod {
  ORIGINAL_PAYMENT = 'original_payment',
  BANK_TRANSFER = 'bank_transfer',
  CHECK = 'check',
  CREDIT_CARD = 'credit_card',
  STUDENT_ACCOUNT_CREDIT = 'student_account_credit'
}

export enum PolicyType {
  TUITION_REFUND = 'tuition_refund',
  FEE_REFUND = 'fee_refund',
  HOUSING_REFUND = 'housing_refund',
  WITHDRAWAL_REFUND = 'withdrawal_refund',
  ADMINISTRATIVE_REFUND = 'administrative_refund'
}

export enum ApprovalLevel {
  AUTOMATIC = 'automatic',
  STAFF = 'staff',
  SUPERVISOR = 'supervisor',
  DIRECTOR = 'director',
  DEAN = 'dean'
}

// Supporting DTOs
export class BankDetailsDto {
  @ApiProperty({ description: 'Bank account number', example: '1234567890' })
  @IsString()
  @Length(8, 17)
  @Matches(/^\d+$/, { message: 'Account number must contain only digits' })
  accountNumber: string;

  @ApiProperty({ description: 'Bank routing number', example: '021000021' })
  @IsString()
  @Length(9, 9)
  @Matches(/^\d{9}$/, { message: 'Routing number must be exactly 9 digits' })
  routingNumber: string;

  @ApiProperty({ description: 'Type of bank account', enum: ['checking', 'savings'], example: 'checking' })
  @IsEnum(['checking', 'savings'])
  accountType: 'checking' | 'savings';

  @ApiProperty({ description: 'Name of the bank', example: 'Chase Bank' })
  @IsString()
  @Length(1, 100)
  bankName: string;

  @ApiProperty({ description: 'Name on the account', example: 'John Doe' })
  @IsString()
  @Length(1, 100)
  accountHolderName: string;

  @ApiPropertyOptional({ description: 'Whether the account is verified', example: true })
  @IsOptional()
  @IsBoolean()
  verified?: boolean;

  @ApiPropertyOptional({ description: 'Date when account was verified' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  verificationDate?: Date;
}

export class RuleConditionDto {
  @ApiProperty({ description: 'Field to evaluate', example: 'refundAmount' })
  @IsString()
  @Length(1, 100)
  field: string;

  @ApiProperty({
    description: 'Comparison operator',
    enum: ['equals', 'not_equals', 'greater_than', 'less_than', 'contains', 'date_before', 'date_after'],
    example: 'greater_than'
  })
  @IsEnum(['equals', 'not_equals', 'greater_than', 'less_than', 'contains', 'date_before', 'date_after'])
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'date_before' | 'date_after';

  @ApiProperty({ description: 'Value to compare against', example: 1000 })
  value: any;

  @ApiPropertyOptional({ description: 'Logical operator for chaining conditions', enum: ['AND', 'OR'], example: 'AND' })
  @IsOptional()
  @IsEnum(['AND', 'OR'])
  logicalOperator?: 'AND' | 'OR';
}

export class RuleActionDto {
  @ApiProperty({
    description: 'Type of action to perform',
    enum: ['set_approval_level', 'calculate_amount', 'require_documents', 'set_timeline', 'auto_approve', 'auto_reject'],
    example: 'set_approval_level'
  })
  @IsEnum(['set_approval_level', 'calculate_amount', 'require_documents', 'set_timeline', 'auto_approve', 'auto_reject'])
  type: 'set_approval_level' | 'calculate_amount' | 'require_documents' | 'set_timeline' | 'auto_approve' | 'auto_reject';

  @ApiProperty({ description: 'Parameters for the action', example: { approvalLevel: 'supervisor' } })
  @IsObject()
  parameters: Record<string, any>;
}

export class RefundRuleDto {
  @ApiProperty({ description: 'Unique identifier for the rule', example: 'rule_001' })
  @IsString()
  @IsUUID()
  id: string;

  @ApiProperty({ description: 'Name of the rule', example: 'High Amount Approval Rule' })
  @IsString()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: 'Description of the rule', example: 'Requires supervisor approval for refunds over $1000' })
  @IsString()
  @Length(1, 500)
  description: string;

  @ApiProperty({ description: 'Conditions that trigger this rule', type: [RuleConditionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RuleConditionDto)
  conditions: RuleConditionDto[];

  @ApiProperty({ description: 'Actions to perform when rule matches', type: [RuleActionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RuleActionDto)
  actions: RuleActionDto[];

  @ApiProperty({ description: 'Priority of the rule (higher number = higher priority)', example: 10 })
  @IsNumber()
  @Min(1)
  @Max(100)
  priority: number;

  @ApiProperty({ description: 'Whether the rule is active', example: true })
  @IsBoolean()
  isActive: boolean;
}

export class ApprovalRequirementDto {
  @ApiProperty({ description: 'Level of approval required', enum: ApprovalLevel, example: ApprovalLevel.SUPERVISOR })
  @IsEnum(ApprovalLevel)
  approvalLevel: ApprovalLevel;

  @ApiProperty({ description: 'Conditions that trigger this approval requirement', type: [RuleConditionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RuleConditionDto)
  conditions: RuleConditionDto[];

  @ApiProperty({ description: 'Roles authorized to provide this approval', example: ['financial_supervisor', 'department_head'] })
  @IsArray()
  @IsString({ each: true })
  requiredRoles: string[];

  @ApiPropertyOptional({ description: 'Maximum amount that can be approved at this level', example: 5000 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  maximumAmount?: number;

  @ApiPropertyOptional({ description: 'Hours before approval times out', example: 48 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(720)
  timeoutHours?: number;
}

export class EscalationRuleDto {
  @ApiProperty({ description: 'Hours after which to escalate', example: 24 })
  @IsNumber()
  @Min(1)
  @Max(168)
  triggerAfterHours: number;

  @ApiProperty({ description: 'Level to escalate to', enum: ApprovalLevel, example: ApprovalLevel.DIRECTOR })
  @IsEnum(ApprovalLevel)
  escalateTo: ApprovalLevel;

  @ApiProperty({ description: 'Notification template to use', example: 'escalation_notification' })
  @IsString()
  @Length(1, 100)
  notificationTemplate: string;
}

export class TimelineRequirementDto {
  @ApiProperty({ description: 'Milestone name', example: 'initial_review' })
  @IsString()
  @Length(1, 100)
  milestone: string;

  @ApiProperty({ description: 'Business days from request submission', example: 3 })
  @IsNumber()
  @Min(0)
  @Max(30)
  businessDaysFromRequest: number;

  @ApiProperty({ description: 'Whether this milestone is required', example: true })
  @IsBoolean()
  isRequired: boolean;

  @ApiPropertyOptional({ description: 'Escalation rules for this milestone', type: [EscalationRuleDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EscalationRuleDto)
  escalationRules?: EscalationRuleDto[];
}

export class CalculationRuleDto {
  @ApiProperty({ description: 'Name of the calculation rule', example: 'Standard Tuition Refund' })
  @IsString()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: 'Description of the calculation', example: 'Percentage-based refund calculation' })
  @IsString()
  @Length(1, 500)
  description: string;

  @ApiProperty({ description: 'Mathematical formula', example: 'originalAmount * refundPercentage - fees' })
  @IsString()
  @Length(1, 1000)
  formula: string;

  @ApiProperty({ description: 'Variables used in the formula', example: { refundPercentage: 0.9, fees: 50 } })
  @IsObject()
  variables: Record<string, any>;

  @ApiProperty({ description: 'Conditions for applying this rule', type: [RuleConditionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RuleConditionDto)
  conditions: RuleConditionDto[];
}

export class ApprovalStepDto {
  @ApiProperty({ description: 'Unique identifier for the approval step', example: 'step_001' })
  @IsString()
  @IsUUID()
  id: string;

  @ApiProperty({ description: 'Level of approval required', enum: ApprovalLevel, example: ApprovalLevel.SUPERVISOR })
  @IsEnum(ApprovalLevel)
  approvalLevel: ApprovalLevel;

  @ApiProperty({ description: 'Role required for approval', example: 'financial_supervisor' })
  @IsString()
  @Length(1, 100)
  requiredRole: string;

  @ApiPropertyOptional({ description: 'User assigned to this step', example: 'user_123' })
  @IsOptional()
  @IsString()
  assignedTo?: string;

  @ApiProperty({ description: 'Status of this approval step', enum: ['pending', 'approved', 'rejected', 'skipped'], example: 'pending' })
  @IsEnum(['pending', 'approved', 'rejected', 'skipped'])
  status: 'pending' | 'approved' | 'rejected' | 'skipped';

  @ApiProperty({ description: 'Date when step was submitted for approval' })
  @IsDate()
  @Type(() => Date)
  submittedDate: Date;

  @ApiPropertyOptional({ description: 'Date when approval response was given' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  responseDate?: Date;

  @ApiPropertyOptional({ description: 'Comments from the approver', example: 'Approved with conditions' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comments?: string;

  @ApiPropertyOptional({ description: 'Supporting documents', example: ['doc_001', 'doc_002'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documents?: string[];
}

export class RefundNotificationDto {
  @ApiProperty({ description: 'Unique identifier for the notification', example: 'notif_001' })
  @IsString()
  @IsUUID()
  id: string;

  @ApiProperty({ description: 'Type of notification', enum: ['email', 'sms', 'portal'], example: 'email' })
  @IsEnum(['email', 'sms', 'portal'])
  type: 'email' | 'sms' | 'portal';

  @ApiProperty({ description: 'Template used for the notification', example: 'refund_approved' })
  @IsString()
  @Length(1, 100)
  template: string;

  @ApiProperty({ description: 'Date when notification was sent' })
  @IsDate()
  @Type(() => Date)
  sentDate: Date;

  @ApiProperty({ description: 'Status of the notification', enum: ['sent', 'delivered', 'failed'], example: 'delivered' })
  @IsEnum(['sent', 'delivered', 'failed'])
  status: 'sent' | 'delivered' | 'failed';

  @ApiProperty({ description: 'Content of the notification', example: 'Your refund request has been approved' })
  @IsString()
  @Length(1, 2000)
  content: string;
}

export class RefundAuditEntryDto {
  @ApiProperty({ description: 'Unique identifier for the audit entry', example: 'audit_001' })
  @IsString()
  @IsUUID()
  id: string;

  @ApiProperty({ description: 'Action that was performed', example: 'Status changed to approved' })
  @IsString()
  @Length(1, 200)
  action: string;

  @ApiProperty({ description: 'User who performed the action', example: 'admin_123' })
  @IsString()
  @Length(1, 100)
  performedBy: string;

  @ApiProperty({ description: 'Timestamp of the action' })
  @IsDate()
  @Type(() => Date)
  timestamp: Date;

  @ApiProperty({ description: 'Additional details about the action', example: { previousStatus: 'pending', newStatus: 'approved' } })
  @IsObject()
  details: Record<string, any>;

  @ApiPropertyOptional({ description: 'IP address of the user', example: '192.168.1.1' })
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({ description: 'User agent string', example: 'Mozilla/5.0...' })
  @IsOptional()
  @IsString()
  userAgent?: string;
}

// Main DTOs
export class CreateRefundRequestDto {
  @ApiProperty({ description: 'Student ID requesting the refund', example: 'stu_123' })
  @IsString()
  @IsUUID()
  studentId: string;

  @ApiProperty({ description: 'Original transaction ID to be refunded', example: 'txn_456' })
  @IsString()
  @IsUUID()
  originalTransactionId: string;

  @ApiProperty({ description: 'Type of refund', enum: RefundType, example: RefundType.TUITION })
  @IsEnum(RefundType)
  refundType: RefundType;

  @ApiProperty({ description: 'Reason for the refund', enum: RefundReason, example: RefundReason.WITHDRAWAL })
  @IsEnum(RefundReason)
  refundReason: RefundReason;

  @ApiProperty({ description: 'Requested refund amount in cents', example: 500000, minimum: 1 })
  @IsNumber()
  @IsPositive()
  @Min(1)
  requestedAmount: number;

  @ApiProperty({ description: 'Preferred refund method', enum: RefundMethod, example: RefundMethod.BANK_TRANSFER })
  @IsEnum(RefundMethod)
  refundMethod: RefundMethod;

  @ApiProperty({ description: 'Description of the refund request', example: 'Course withdrawal due to medical reasons' })
  @IsString()
  @Length(10, 1000)
  description: string;

  @ApiPropertyOptional({ description: 'Supporting documents', example: ['doc_001', 'doc_002'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  supportingDocuments?: string[];

  @ApiProperty({ description: 'User ID who is requesting the refund', example: 'user_789' })
  @IsString()
  @Length(1, 100)
  requestedBy: string;

  @ApiPropertyOptional({ description: 'Bank details for refund', type: BankDetailsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => BankDetailsDto)
  bankDetails?: BankDetailsDto;
}

export class UpdateRefundRequestDto {
  @ApiPropertyOptional({ description: 'Updated refund status', enum: RefundStatus })
  @IsOptional()
  @IsEnum(RefundStatus)
  status?: RefundStatus;

  @ApiPropertyOptional({ description: 'Approved refund amount in cents', minimum: 1 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  approvedAmount?: number;

  @ApiPropertyOptional({ description: 'Updated refund method', enum: RefundMethod })
  @IsOptional()
  @IsEnum(RefundMethod)
  refundMethod?: RefundMethod;

  @ApiPropertyOptional({ description: 'User who processed the update', example: 'admin_123' })
  @IsOptional()
  @IsString()
  processedBy?: string;

  @ApiPropertyOptional({ description: 'Additional internal notes', example: ['Updated approval amount'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  internalNotes?: string[];

  @ApiPropertyOptional({ description: 'Updated bank details', type: BankDetailsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => BankDetailsDto)
  bankDetails?: BankDetailsDto;
}

export class ApproveRefundRequestDto {
  @ApiProperty({ description: 'User approving the refund', example: 'supervisor_123' })
  @IsString()
  @Length(1, 100)
  approvedBy: string;

  @ApiPropertyOptional({ description: 'Approved amount (if different from requested)', minimum: 1 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  approvedAmount?: number;

  @ApiPropertyOptional({ description: 'Approval comments', example: 'Approved with documentation review' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comments?: string;

  @ApiPropertyOptional({ description: 'Supporting documents for approval', example: ['approval_doc_001'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documents?: string[];
}

export class RejectRefundRequestDto {
  @ApiProperty({ description: 'User rejecting the refund', example: 'supervisor_123' })
  @IsString()
  @Length(1, 100)
  rejectedBy: string;

  @ApiProperty({ description: 'Reason for rejection', example: 'Insufficient documentation provided' })
  @IsString()
  @Length(10, 500)
  reason: string;

  @ApiPropertyOptional({ description: 'Additional comments', example: 'Please provide medical withdrawal documentation' })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  comments?: string;
}

export class CancelRefundRequestDto {
  @ApiProperty({ description: 'User cancelling the refund', example: 'student_123' })
  @IsString()
  @Length(1, 100)
  cancelledBy: string;

  @ApiProperty({ description: 'Reason for cancellation', example: 'No longer needed' })
  @IsString()
  @Length(10, 500)
  reason: string;
}

export class CreateRefundPolicyDto {
  @ApiProperty({ description: 'Name of the policy', example: 'Standard Tuition Refund Policy' })
  @IsString()
  @Length(1, 200)
  name: string;

  @ApiProperty({ description: 'Description of the policy', example: 'Standard refund policy for tuition payments' })
  @IsString()
  @Length(1, 1000)
  description: string;

  @ApiProperty({ description: 'Type of policy', enum: PolicyType, example: PolicyType.TUITION_REFUND })
  @IsEnum(PolicyType)
  policyType: PolicyType;

  @ApiProperty({ description: 'Type of refund this policy applies to', enum: RefundType, example: RefundType.TUITION })
  @IsEnum(RefundType)
  refundType: RefundType;

  @ApiProperty({ description: 'Date when policy becomes effective' })
  @IsDate()
  @Type(() => Date)
  effectiveDate: Date;

  @ApiPropertyOptional({ description: 'Date when policy expires' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expirationDate?: Date;

  @ApiProperty({ description: 'Rules that define the policy', type: [RefundRuleDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RefundRuleDto)
  rules: RefundRuleDto[];

  @ApiProperty({ description: 'Approval requirements', type: [ApprovalRequirementDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ApprovalRequirementDto)
  approvalRequirements: ApprovalRequirementDto[];

  @ApiProperty({ description: 'Required documents', example: ['withdrawal_form', 'transcript'] })
  @IsArray()
  @IsString({ each: true })
  documentRequirements: string[];

  @ApiProperty({ description: 'Timeline requirements', type: [TimelineRequirementDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TimelineRequirementDto)
  timelineRequirements: TimelineRequirementDto[];

  @ApiProperty({ description: 'Calculation rules', type: [CalculationRuleDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CalculationRuleDto)
  calculationRules: CalculationRuleDto[];
}

export class RefundFilterDto {
  @ApiPropertyOptional({ description: 'Filter by student ID', example: 'stu_123' })
  @IsOptional()
  @IsString()
  studentId?: string;

  @ApiPropertyOptional({ description: 'Filter by refund status', enum: RefundStatus })
  @IsOptional()
  @IsEnum(RefundStatus)
  status?: RefundStatus;

  @ApiPropertyOptional({ description: 'Filter by refund type', enum: RefundType })
  @IsOptional()
  @IsEnum(RefundType)
  refundType?: RefundType;

  @ApiPropertyOptional({ description: 'Filter by refund reason', enum: RefundReason })
  @IsOptional()
  @IsEnum(RefundReason)
  refundReason?: RefundReason;

  @ApiPropertyOptional({ description: 'Filter by refund method', enum: RefundMethod })
  @IsOptional()
  @IsEnum(RefundMethod)
  refundMethod?: RefundMethod;

  @ApiPropertyOptional({ description: 'Start date for request date range' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @ApiPropertyOptional({ description: 'End date for request date range' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @ApiPropertyOptional({ description: 'Minimum refund amount', minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minAmount?: number;

  @ApiPropertyOptional({ description: 'Maximum refund amount', minimum: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxAmount?: number;

  @ApiPropertyOptional({ description: 'Filter by priority', enum: ['low', 'normal', 'high', 'urgent'] })
  @IsOptional()
  @IsEnum(['low', 'normal', 'high', 'urgent'])
  priority?: 'low' | 'normal' | 'high' | 'urgent';

  @ApiPropertyOptional({ description: 'Page number for pagination', minimum: 1, default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Number of items per page', minimum: 1, maximum: 100, default: 20 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Transform(({ value }) => parseInt(value))
  limit?: number = 20;

  @ApiPropertyOptional({ description: 'Sort field', example: 'requestDate' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'requestDate';

  @ApiPropertyOptional({ description: 'Sort order', enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}

export class ProcessBatchRefundsDto {
  @ApiProperty({ description: 'Array of refund IDs to process', example: ['refund_001', 'refund_002'] })
  @IsArray()
  @IsString({ each: true })
  @IsUUID(undefined, { each: true })
  refundIds: string[];

  @ApiProperty({ description: 'User processing the batch', example: 'admin_123' })
  @IsString()
  @Length(1, 100)
  processedBy: string;
}

// Response DTOs
export class RefundRequestResponseDto {
  @ApiProperty({ description: 'Unique identifier for the refund request', example: 'refund_001' })
  id: string;

  @ApiProperty({ description: 'Student ID', example: 'stu_123' })
  studentId: string;

  @ApiProperty({ description: 'Original transaction ID', example: 'txn_456' })
  originalTransactionId: string;

  @ApiProperty({ description: 'Type of refund', enum: RefundType, example: RefundType.TUITION })
  refundType: RefundType;

  @ApiProperty({ description: 'Reason for refund', enum: RefundReason, example: RefundReason.WITHDRAWAL })
  refundReason: RefundReason;

  @ApiProperty({ description: 'Requested amount in cents', example: 500000 })
  requestedAmount: number;

  @ApiPropertyOptional({ description: 'Approved amount in cents', example: 450000 })
  approvedAmount?: number;

  @ApiProperty({ description: 'Refund method', enum: RefundMethod, example: RefundMethod.BANK_TRANSFER })
  refundMethod: RefundMethod;

  @ApiProperty({ description: 'Current status', enum: RefundStatus, example: RefundStatus.APPROVED })
  status: RefundStatus;

  @ApiProperty({ description: 'Priority level', enum: ['low', 'normal', 'high', 'urgent'], example: 'normal' })
  priority: 'low' | 'normal' | 'high' | 'urgent';

  @ApiProperty({ description: 'Date when refund was requested' })
  requestDate: Date;

  @ApiPropertyOptional({ description: 'Due date for processing' })
  dueDate?: Date;

  @ApiPropertyOptional({ description: 'Date when refund was approved' })
  approvalDate?: Date;

  @ApiPropertyOptional({ description: 'Date when refund was processed' })
  processedDate?: Date;

  @ApiPropertyOptional({ description: 'Date when refund was completed' })
  completedDate?: Date;

  @ApiProperty({ description: 'User who requested the refund', example: 'stu_123' })
  requestedBy: string;

  @ApiPropertyOptional({ description: 'User who approved the refund', example: 'supervisor_123' })
  approvedBy?: string;

  @ApiPropertyOptional({ description: 'User who processed the refund', example: 'admin_123' })
  processedBy?: string;

  @ApiProperty({ description: 'Description of the refund request', example: 'Course withdrawal refund' })
  description: string;

  @ApiProperty({ description: 'Supporting documents', example: ['doc_001', 'doc_002'] })
  supportingDocuments: string[];

  @ApiProperty({ description: 'Internal notes', example: ['Initial review completed'] })
  internalNotes: string[];

  @ApiProperty({ description: 'Student notifications', type: [RefundNotificationDto] })
  studentNotifications: RefundNotificationDto[];

  @ApiProperty({ description: 'Approval workflow steps', type: [ApprovalStepDto] })
  approvalWorkflow: ApprovalStepDto[];

  @ApiProperty({ description: 'Audit trail entries', type: [RefundAuditEntryDto] })
  auditTrail: RefundAuditEntryDto[];

  @ApiPropertyOptional({ description: 'Bank details for refund', type: BankDetailsDto })
  bankDetails?: BankDetailsDto;

  @ApiProperty({ description: 'Date when record was created' })
  createdAt: Date;

  @ApiProperty({ description: 'Date when record was last updated' })
  updatedAt: Date;
}

export class RefundPolicyResponseDto {
  @ApiProperty({ description: 'Unique identifier for the policy', example: 'policy_001' })
  id: string;

  @ApiProperty({ description: 'Name of the policy', example: 'Standard Tuition Refund Policy' })
  name: string;

  @ApiProperty({ description: 'Description of the policy', example: 'Standard refund policy for tuition payments' })
  description: string;

  @ApiProperty({ description: 'Type of policy', enum: PolicyType, example: PolicyType.TUITION_REFUND })
  policyType: PolicyType;

  @ApiProperty({ description: 'Type of refund', enum: RefundType, example: RefundType.TUITION })
  refundType: RefundType;

  @ApiProperty({ description: 'Whether policy is active', example: true })
  isActive: boolean;

  @ApiProperty({ description: 'Effective date of the policy' })
  effectiveDate: Date;

  @ApiPropertyOptional({ description: 'Expiration date of the policy' })
  expirationDate?: Date;

  @ApiProperty({ description: 'Policy rules', type: [RefundRuleDto] })
  rules: RefundRuleDto[];

  @ApiProperty({ description: 'Approval requirements', type: [ApprovalRequirementDto] })
  approvalRequirements: ApprovalRequirementDto[];

  @ApiProperty({ description: 'Required documents', example: ['withdrawal_form', 'transcript'] })
  documentRequirements: string[];

  @ApiProperty({ description: 'Timeline requirements', type: [TimelineRequirementDto] })
  timelineRequirements: TimelineRequirementDto[];

  @ApiProperty({ description: 'Calculation rules', type: [CalculationRuleDto] })
  calculationRules: CalculationRuleDto[];

  @ApiProperty({ description: 'Date when policy was created' })
  createdAt: Date;

  @ApiProperty({ description: 'Date when policy was last updated' })
  updatedAt: Date;
}

export class RefundBatchResponseDto {
  @ApiProperty({ description: 'Unique identifier for the batch', example: 'batch_001' })
  id: string;

  @ApiProperty({ description: 'Date when batch was processed' })
  batchDate: Date;

  @ApiProperty({ description: 'Total amount in the batch', example: 1500000 })
  totalAmount: number;

  @ApiProperty({ description: 'Number of refunds in the batch', example: 15 })
  refundCount: number;

  @ApiProperty({ description: 'Status of the batch', enum: ['pending', 'processing', 'completed', 'failed'], example: 'completed' })
  status: 'pending' | 'processing' | 'completed' | 'failed';

  @ApiProperty({ description: 'User who processed the batch', example: 'admin_123' })
  processedBy: string;

  @ApiProperty({ description: 'Refund IDs in the batch', example: ['refund_001', 'refund_002'] })
  refundIds: string[];

  @ApiProperty({ description: 'Whether bank file was generated', example: true })
  bankFileGenerated: boolean;

  @ApiPropertyOptional({ description: 'Name of the generated bank file', example: 'refund_batch_001_2025-01-15.ach' })
  bankFileName?: string;

  @ApiPropertyOptional({ description: 'Date when batch was completed' })
  completedAt?: Date;

  @ApiProperty({ description: 'Date when batch was created' })
  createdAt: Date;
}

export class RefundAnalyticsResponseDto {
  @ApiProperty({ description: 'Total number of refunds', example: 245 })
  totalRefunds: number;

  @ApiProperty({ description: 'Total refund amount in cents', example: 48750000 })
  totalAmount: number;

  @ApiProperty({ description: 'Average refund amount in cents', example: 198980 })
  averageAmount: number;

  @ApiProperty({ description: 'Average processing time in days', example: 5.2 })
  averageProcessingTime: number;

  @ApiProperty({ description: 'Approval rate percentage', example: 87.3 })
  approvalRate: number;

  @ApiProperty({ description: 'Rejection rate percentage', example: 12.7 })
  rejectionRate: number;

  @ApiProperty({ description: 'Processing efficiency percentage', example: 94.1 })
  processingEfficiency: number;

  @ApiProperty({
    description: 'Refunds by type',
    example: {
      tuition: 150,
      fees: 45,
      housing: 30,
      meal_plan: 20
    }
  })
  refundsByType: Record<string, number>;

  @ApiProperty({
    description: 'Refunds by reason',
    example: {
      withdrawal: 120,
      overpayment: 50,
      course_cancellation: 35,
      schedule_change: 25,
      other: 15
    }
  })
  refundsByReason: Record<string, number>;

  @ApiProperty({
    description: 'Refunds by status',
    example: {
      completed: 180,
      pending: 25,
      under_review: 15,
      rejected: 15,
      processing: 10
    }
  })
  refundsByStatus: Record<string, number>;

  @ApiProperty({
    description: 'Monthly trends',
    example: {
      'January': { count: 25, amount: 525000 },
      'February': { count: 30, amount: 612000 },
      'March': { count: 35, amount: 717500 }
    }
  })
  monthlyTrends: Record<string, any>;

  @ApiProperty({ description: 'Policy compliance percentage', example: 96.8 })
  policyCompliance: number;
}

export class RefundCalculationResponseDto {
  @ApiProperty({ description: 'Eligible refund amount in cents', example: 450000 })
  eligibleAmount: number;

  @ApiProperty({ description: 'Refund percentage applied', example: 90 })
  refundPercentage: number;

  @ApiProperty({ description: 'Processing fees in cents', example: 5000 })
  fees: number;

  @ApiProperty({ description: 'Net refund amount in cents', example: 445000 })
  netRefundAmount: number;

  @ApiProperty({ description: 'Calculation explanation', example: '500000 * 90% - 5000 = 445000' })
  calculation: string;

  @ApiProperty({ description: 'Applied rules', example: ['Standard withdrawal policy', 'Processing fee rule'] })
  appliedRules: string[];

  @ApiProperty({ description: 'Warnings or notices', example: ['Late withdrawal fee applied'] })
  warnings: string[];
}

export class PolicyEvaluationResponseDto {
  @ApiProperty({ description: 'Whether refund is eligible under policy', example: true })
  eligible: boolean;

  @ApiProperty({ description: 'Calculated refund amount in cents', example: 445000 })
  calculatedAmount: number;

  @ApiProperty({ description: 'Required approval levels', enum: ApprovalLevel, isArray: true, example: [ApprovalLevel.SUPERVISOR] })
  requiredApprovals: ApprovalLevel[];

  @ApiProperty({ description: 'Required documents', example: ['withdrawal_form', 'medical_documentation'] })
  requiredDocuments: string[];

  @ApiProperty({
    description: 'Timeline milestones',
    example: {
      'initial_review': '2025-01-18T00:00:00Z',
      'final_approval': '2025-01-25T00:00:00Z'
    }
  })
  timeline: Record<string, Date>;

  @ApiProperty({ description: 'Policy violations', example: ['Missing required documentation'] })
  violations: string[];
}

export class RefundPaginationMetaDto {
  @ApiProperty({ description: 'Current page number', example: 1 })
  page: number;

  @ApiProperty({ description: 'Items per page', example: 20 })
  limit: number;

  @ApiProperty({ description: 'Total number of items', example: 245 })
  total: number;

  @ApiProperty({ description: 'Total number of pages', example: 13 })
  totalPages: number;

  @ApiProperty({ description: 'Whether there is a next page', example: true })
  hasNextPage: boolean;

  @ApiProperty({ description: 'Whether there is a previous page', example: false })
  hasPreviousPage: boolean;
}

export class PaginatedRefundResponseDto {
  @ApiProperty({ description: 'Array of refund requests', type: [RefundRequestResponseDto] })
  data: RefundRequestResponseDto[];

  @ApiProperty({ description: 'Pagination metadata', type: RefundPaginationMetaDto })
  meta: RefundPaginationMetaDto;
}