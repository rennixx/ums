import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';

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

// Interfaces
interface RefundRequest {
  id: string;
  studentId: string;
  originalTransactionId: string;
  refundType: RefundType;
  refundReason: RefundReason;
  requestedAmount: number;
  approvedAmount?: number;
  refundMethod: RefundMethod;
  status: RefundStatus;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  requestDate: Date;
  dueDate?: Date;
  approvalDate?: Date;
  processedDate?: Date;
  completedDate?: Date;
  requestedBy: string;
  approvedBy?: string;
  processedBy?: string;
  description: string;
  supportingDocuments: string[];
  internalNotes: string[];
  studentNotifications: RefundNotification[];
  approvalWorkflow: ApprovalStep[];
  auditTrail: RefundAuditEntry[];
  bankDetails?: BankDetails;
  createdAt: Date;
  updatedAt: Date;
}

interface RefundPolicy {
  id: string;
  name: string;
  description: string;
  policyType: PolicyType;
  refundType: RefundType;
  isActive: boolean;
  effectiveDate: Date;
  expirationDate?: Date;
  rules: RefundRule[];
  approvalRequirements: ApprovalRequirement[];
  documentRequirements: string[];
  timelineRequirements: TimelineRequirement[];
  calculationRules: CalculationRule[];
  createdAt: Date;
  updatedAt: Date;
}

interface RefundRule {
  id: string;
  name: string;
  description: string;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number;
  isActive: boolean;
}

interface RuleCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'date_before' | 'date_after';
  value: any;
  logicalOperator?: 'AND' | 'OR';
}

interface RuleAction {
  type: 'set_approval_level' | 'calculate_amount' | 'require_documents' | 'set_timeline' | 'auto_approve' | 'auto_reject';
  parameters: Record<string, any>;
}

interface ApprovalRequirement {
  approvalLevel: ApprovalLevel;
  conditions: RuleCondition[];
  requiredRoles: string[];
  maximumAmount?: number;
  timeoutHours?: number;
}

interface TimelineRequirement {
  milestone: string;
  businessDaysFromRequest: number;
  isRequired: boolean;
  escalationRules?: EscalationRule[];
}

interface EscalationRule {
  triggerAfterHours: number;
  escalateTo: ApprovalLevel;
  notificationTemplate: string;
}

interface CalculationRule {
  name: string;
  description: string;
  formula: string;
  variables: Record<string, any>;
  conditions: RuleCondition[];
}

interface ApprovalStep {
  id: string;
  approvalLevel: ApprovalLevel;
  requiredRole: string;
  assignedTo?: string;
  status: 'pending' | 'approved' | 'rejected' | 'skipped';
  submittedDate: Date;
  responseDate?: Date;
  comments?: string;
  documents?: string[];
}

interface RefundNotification {
  id: string;
  type: 'email' | 'sms' | 'portal';
  template: string;
  sentDate: Date;
  status: 'sent' | 'delivered' | 'failed';
  content: string;
}

interface RefundAuditEntry {
  id: string;
  action: string;
  performedBy: string;
  timestamp: Date;
  details: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

interface BankDetails {
  accountNumber: string;
  routingNumber: string;
  accountType: 'checking' | 'savings';
  bankName: string;
  accountHolderName: string;
  verified: boolean;
  verificationDate?: Date;
}

interface RefundBatch {
  id: string;
  batchDate: Date;
  totalAmount: number;
  refundCount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  processedBy: string;
  refundIds: string[];
  bankFileGenerated: boolean;
  bankFileName?: string;
  completedAt?: Date;
  createdAt: Date;
}

interface RefundAnalytics {
  totalRefunds: number;
  totalAmount: number;
  averageAmount: number;
  averageProcessingTime: number;
  approvalRate: number;
  rejectionRate: number;
  processingEfficiency: number;
  refundsByType: Record<RefundType, number>;
  refundsByReason: Record<RefundReason, number>;
  refundsByStatus: Record<RefundStatus, number>;
  monthlyTrends: Record<string, any>;
  policyCompliance: number;
}

interface RefundCalculationResult {
  eligibleAmount: number;
  refundPercentage: number;
  fees: number;
  netRefundAmount: number;
  calculation: string;
  appliedRules: string[];
  warnings: string[];
}

@Injectable()
export class RefundManagementService {

  // Refund Request Management
  async createRefundRequest(requestData: {
    studentId: string;
    originalTransactionId: string;
    refundType: RefundType;
    refundReason: RefundReason;
    requestedAmount: number;
    refundMethod: RefundMethod;
    description: string;
    supportingDocuments?: string[];
    requestedBy: string;
    bankDetails?: BankDetails;
  }): Promise<RefundRequest> {
    try {
      // Validate refund eligibility
      await this.validateRefundEligibility(requestData);

      // Calculate refund amount based on policies
      const calculation = await this.calculateRefundAmount(requestData);

      // Determine approval workflow
      const approvalWorkflow = await this.determineApprovalWorkflow(requestData, calculation);

      // Create refund request
      const refundRequest: RefundRequest = {
        id: this.generateId('refund'),
        studentId: requestData.studentId,
        originalTransactionId: requestData.originalTransactionId,
        refundType: requestData.refundType,
        refundReason: requestData.refundReason,
        requestedAmount: requestData.requestedAmount,
        approvedAmount: calculation.netRefundAmount,
        refundMethod: requestData.refundMethod,
        status: approvalWorkflow.length > 0 ? RefundStatus.PENDING : RefundStatus.APPROVED,
        priority: this.determinePriority(requestData),
        requestDate: new Date(),
        dueDate: this.calculateDueDate(requestData.refundType),
        requestedBy: requestData.requestedBy,
        description: requestData.description,
        supportingDocuments: requestData.supportingDocuments || [],
        internalNotes: [],
        studentNotifications: [],
        approvalWorkflow: approvalWorkflow,
        auditTrail: [{
          id: this.generateId('audit'),
          action: 'Refund request created',
          performedBy: requestData.requestedBy,
          timestamp: new Date(),
          details: { requestedAmount: requestData.requestedAmount, refundType: requestData.refundType }
        }],
        bankDetails: requestData.bankDetails,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Send initial notification
      await this.sendNotification(refundRequest.id, 'refund_request_created');

      // If auto-approved, process immediately
      if (refundRequest.status === RefundStatus.APPROVED) {
        await this.processRefund(refundRequest.id);
      }

      return refundRequest;
    } catch (error) {
      throw new BadRequestException(`Failed to create refund request: ${error.message}`);
    }
  }

  async getRefundRequest(refundId: string): Promise<RefundRequest> {
    try {
      // Mock implementation - would fetch from database
      return {
        id: refundId,
        studentId: 'stu_001',
        originalTransactionId: 'txn_001',
        refundType: RefundType.TUITION,
        refundReason: RefundReason.WITHDRAWAL,
        requestedAmount: 5000,
        approvedAmount: 4500,
        refundMethod: RefundMethod.BANK_TRANSFER,
        status: RefundStatus.UNDER_REVIEW,
        priority: 'normal',
        requestDate: new Date('2025-01-10'),
        dueDate: new Date('2025-01-20'),
        requestedBy: 'stu_001',
        description: 'Course withdrawal refund request',
        supportingDocuments: ['doc_001', 'doc_002'],
        internalNotes: ['Initial review completed'],
        studentNotifications: [],
        approvalWorkflow: [],
        auditTrail: [],
        createdAt: new Date('2025-01-10'),
        updatedAt: new Date()
      };
    } catch (error) {
      throw new NotFoundException(`Refund request not found: ${error.message}`);
    }
  }

  async updateRefundRequest(refundId: string, updates: Partial<RefundRequest>): Promise<RefundRequest> {
    try {
      const existingRequest = await this.getRefundRequest(refundId);

      // Validate status transitions
      if (updates.status && updates.status !== existingRequest.status) {
        await this.validateStatusTransition(existingRequest.status, updates.status);
      }

      const updatedRequest = {
        ...existingRequest,
        ...updates,
        updatedAt: new Date()
      };

      // Add audit entry
      if (updates.status) {
        updatedRequest.auditTrail.push({
          id: this.generateId('audit'),
          action: `Status changed to ${updates.status}`,
          performedBy: updates.processedBy || 'system',
          timestamp: new Date(),
          details: { previousStatus: existingRequest.status, newStatus: updates.status }
        });
      }

      return updatedRequest;
    } catch (error) {
      throw new BadRequestException(`Failed to update refund request: ${error.message}`);
    }
  }

  async cancelRefundRequest(refundId: string, cancelledBy: string, reason: string): Promise<RefundRequest> {
    try {
      const request = await this.getRefundRequest(refundId);

      if (!['pending', 'under_review'].includes(request.status)) {
        throw new ConflictException('Cannot cancel refund in current status');
      }

      return await this.updateRefundRequest(refundId, {
        status: RefundStatus.CANCELLED,
        processedBy: cancelledBy,
        internalNotes: [...request.internalNotes, `Cancelled: ${reason}`],
        processedDate: new Date()
      });
    } catch (error) {
      throw new BadRequestException(`Failed to cancel refund request: ${error.message}`);
    }
  }

  // Approval Workflow Management
  async approveRefundRequest(refundId: string, approvalData: {
    approvedBy: string;
    approvedAmount?: number;
    comments?: string;
    documents?: string[];
  }): Promise<RefundRequest> {
    try {
      const request = await this.getRefundRequest(refundId);

      if (request.status !== RefundStatus.UNDER_REVIEW) {
        throw new ConflictException('Refund is not in reviewable status');
      }

      // Update approval workflow
      const currentStep = request.approvalWorkflow.find(step => step.status === 'pending');
      if (currentStep) {
        currentStep.status = 'approved';
        currentStep.assignedTo = approvalData.approvedBy;
        currentStep.responseDate = new Date();
        currentStep.comments = approvalData.comments;
        currentStep.documents = approvalData.documents;
      }

      // Check if all approvals are complete
      const allApproved = request.approvalWorkflow.every(step => step.status === 'approved');
      const newStatus = allApproved ? RefundStatus.APPROVED : RefundStatus.UNDER_REVIEW;

      const updatedRequest = await this.updateRefundRequest(refundId, {
        status: newStatus,
        approvedBy: approvalData.approvedBy,
        approvedAmount: approvalData.approvedAmount || request.approvedAmount,
        approvalDate: allApproved ? new Date() : undefined,
        approvalWorkflow: request.approvalWorkflow
      });

      // Send notification
      await this.sendNotification(refundId, allApproved ? 'refund_approved' : 'refund_step_approved');

      // If fully approved, queue for processing
      if (allApproved) {
        await this.processRefund(refundId);
      }

      return updatedRequest;
    } catch (error) {
      throw new BadRequestException(`Failed to approve refund request: ${error.message}`);
    }
  }

  async rejectRefundRequest(refundId: string, rejectionData: {
    rejectedBy: string;
    reason: string;
    comments?: string;
  }): Promise<RefundRequest> {
    try {
      const request = await this.getRefundRequest(refundId);

      if (request.status !== RefundStatus.UNDER_REVIEW) {
        throw new ConflictException('Refund is not in reviewable status');
      }

      const updatedRequest = await this.updateRefundRequest(refundId, {
        status: RefundStatus.REJECTED,
        processedBy: rejectionData.rejectedBy,
        processedDate: new Date(),
        internalNotes: [...request.internalNotes, `Rejected: ${rejectionData.reason}`, rejectionData.comments || ''].filter(Boolean)
      });

      // Send notification
      await this.sendNotification(refundId, 'refund_rejected');

      return updatedRequest;
    } catch (error) {
      throw new BadRequestException(`Failed to reject refund request: ${error.message}`);
    }
  }

  // Refund Processing
  async processRefund(refundId: string): Promise<RefundRequest> {
    try {
      const request = await this.getRefundRequest(refundId);

      if (request.status !== RefundStatus.APPROVED) {
        throw new ConflictException('Refund must be approved before processing');
      }

      // Update status to processing
      await this.updateRefundRequest(refundId, {
        status: RefundStatus.PROCESSING,
        processedDate: new Date()
      });

      // Process based on refund method
      const result = await this.executeRefundPayment(request);

      const finalStatus = result.success ? RefundStatus.COMPLETED : RefundStatus.FAILED;
      const updatedRequest = await this.updateRefundRequest(refundId, {
        status: finalStatus,
        completedDate: result.success ? new Date() : undefined,
        internalNotes: [...request.internalNotes, result.message]
      });

      // Send completion notification
      await this.sendNotification(refundId, result.success ? 'refund_completed' : 'refund_failed');

      return updatedRequest;
    } catch (error) {
      throw new BadRequestException(`Failed to process refund: ${error.message}`);
    }
  }

  async processBatchRefunds(refundIds: string[], processedBy: string): Promise<RefundBatch> {
    try {
      const batchId = this.generateId('batch');
      let totalAmount = 0;
      let successCount = 0;

      const batch: RefundBatch = {
        id: batchId,
        batchDate: new Date(),
        totalAmount: 0,
        refundCount: refundIds.length,
        status: 'processing',
        processedBy: processedBy,
        refundIds: refundIds,
        bankFileGenerated: false,
        createdAt: new Date()
      };

      // Process each refund
      for (const refundId of refundIds) {
        try {
          const refund = await this.processRefund(refundId);
          if (refund.status === RefundStatus.COMPLETED) {
            totalAmount += refund.approvedAmount || 0;
            successCount++;
          }
        } catch (error) {
          console.error(`Failed to process refund ${refundId}:`, error);
        }
      }

      // Generate bank file if needed
      if (successCount > 0) {
        const bankFileName = await this.generateBankFile(batchId, refundIds);
        batch.bankFileGenerated = true;
        batch.bankFileName = bankFileName;
      }

      batch.totalAmount = totalAmount;
      batch.status = successCount === refundIds.length ? 'completed' : 'failed';
      batch.completedAt = new Date();

      return batch;
    } catch (error) {
      throw new BadRequestException(`Failed to process batch refunds: ${error.message}`);
    }
  }

  // Policy Management
  async createRefundPolicy(policyData: {
    name: string;
    description: string;
    policyType: PolicyType;
    refundType: RefundType;
    effectiveDate: Date;
    expirationDate?: Date;
    rules: RefundRule[];
    approvalRequirements: ApprovalRequirement[];
    documentRequirements: string[];
    timelineRequirements: TimelineRequirement[];
    calculationRules: CalculationRule[];
  }): Promise<RefundPolicy> {
    try {
      const policy: RefundPolicy = {
        id: this.generateId('policy'),
        name: policyData.name,
        description: policyData.description,
        policyType: policyData.policyType,
        refundType: policyData.refundType,
        isActive: true,
        effectiveDate: policyData.effectiveDate,
        expirationDate: policyData.expirationDate,
        rules: policyData.rules,
        approvalRequirements: policyData.approvalRequirements,
        documentRequirements: policyData.documentRequirements,
        timelineRequirements: policyData.timelineRequirements,
        calculationRules: policyData.calculationRules,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return policy;
    } catch (error) {
      throw new BadRequestException(`Failed to create refund policy: ${error.message}`);
    }
  }

  async getRefundPolicies(refundType?: RefundType): Promise<RefundPolicy[]> {
    try {
      // Mock implementation
      const policies: RefundPolicy[] = [
        {
          id: 'policy_001',
          name: 'Standard Tuition Refund Policy',
          description: 'Standard refund policy for tuition payments',
          policyType: PolicyType.TUITION_REFUND,
          refundType: RefundType.TUITION,
          isActive: true,
          effectiveDate: new Date('2024-08-01'),
          rules: [],
          approvalRequirements: [],
          documentRequirements: ['withdrawal_form', 'academic_transcript'],
          timelineRequirements: [],
          calculationRules: [],
          createdAt: new Date('2024-07-01'),
          updatedAt: new Date('2024-07-01')
        }
      ];

      return refundType ? policies.filter(p => p.refundType === refundType) : policies;
    } catch (error) {
      throw new BadRequestException(`Failed to get refund policies: ${error.message}`);
    }
  }

  async evaluateRefundPolicy(refundData: any, policyId: string): Promise<{
    eligible: boolean;
    calculatedAmount: number;
    requiredApprovals: ApprovalLevel[];
    requiredDocuments: string[];
    timeline: Record<string, Date>;
    violations: string[];
  }> {
    try {
      const policy = await this.getRefundPolicy(policyId);
      
      // Evaluate rules
      const ruleResults = await this.evaluateRules(policy.rules, refundData);
      
      // Calculate amount
      const calculatedAmount = await this.applyCalculationRules(policy.calculationRules, refundData);
      
      // Determine approvals
      const requiredApprovals = await this.determineRequiredApprovals(policy.approvalRequirements, refundData);
      
      // Build timeline
      const timeline = await this.buildTimeline(policy.timelineRequirements);

      return {
        eligible: ruleResults.eligible,
        calculatedAmount: calculatedAmount,
        requiredApprovals: requiredApprovals,
        requiredDocuments: policy.documentRequirements,
        timeline: timeline,
        violations: ruleResults.violations
      };
    } catch (error) {
      throw new BadRequestException(`Failed to evaluate refund policy: ${error.message}`);
    }
  }

  // Analytics and Reporting
  async getRefundAnalytics(filter?: {
    startDate?: Date;
    endDate?: Date;
    refundType?: RefundType;
    status?: RefundStatus;
    studentId?: string;
  }): Promise<RefundAnalytics> {
    try {
      // Mock implementation
      return {
        totalRefunds: 245,
        totalAmount: 487500,
        averageAmount: 1989.80,
        averageProcessingTime: 5.2, // days
        approvalRate: 87.3,
        rejectionRate: 12.7,
        processingEfficiency: 94.1,
        refundsByType: {
          [RefundType.TUITION]: 150,
          [RefundType.FEES]: 45,
          [RefundType.HOUSING]: 30,
          [RefundType.MEAL_PLAN]: 20
        } as Record<RefundType, number>,
        refundsByReason: {
          [RefundReason.WITHDRAWAL]: 120,
          [RefundReason.OVERPAYMENT]: 50,
          [RefundReason.COURSE_CANCELLATION]: 35,
          [RefundReason.SCHEDULE_CHANGE]: 25,
          [RefundReason.OTHER]: 15
        } as Record<RefundReason, number>,
        refundsByStatus: {
          [RefundStatus.COMPLETED]: 180,
          [RefundStatus.PENDING]: 25,
          [RefundStatus.UNDER_REVIEW]: 15,
          [RefundStatus.REJECTED]: 15,
          [RefundStatus.PROCESSING]: 10
        } as Record<RefundStatus, number>,
        monthlyTrends: {
          'January': { count: 25, amount: 52500 },
          'February': { count: 30, amount: 61200 },
          'March': { count: 35, amount: 71750 }
        },
        policyCompliance: 96.8
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get refund analytics: ${error.message}`);
    }
  }

  async getRefundsByStudent(studentId: string): Promise<RefundRequest[]> {
    try {
      // Mock implementation
      return [
        {
          id: 'refund_001',
          studentId: studentId,
          originalTransactionId: 'txn_001',
          refundType: RefundType.TUITION,
          refundReason: RefundReason.WITHDRAWAL,
          requestedAmount: 5000,
          approvedAmount: 4500,
          refundMethod: RefundMethod.BANK_TRANSFER,
          status: RefundStatus.COMPLETED,
          priority: 'normal',
          requestDate: new Date('2025-01-10'),
          completedDate: new Date('2025-01-18'),
          requestedBy: studentId,
          approvedBy: 'admin_001',
          description: 'Course withdrawal refund',
          supportingDocuments: [],
          internalNotes: [],
          studentNotifications: [],
          approvalWorkflow: [],
          auditTrail: [],
          createdAt: new Date('2025-01-10'),
          updatedAt: new Date('2025-01-18')
        }
      ];
    } catch (error) {
      throw new BadRequestException(`Failed to get student refunds: ${error.message}`);
    }
  }

  // Private helper methods
  private async validateRefundEligibility(requestData: any): Promise<void> {
    // Validate transaction exists and is refundable
    // Check policy eligibility
    // Validate refund amount
    
    if (requestData.requestedAmount <= 0) {
      throw new BadRequestException('Refund amount must be greater than 0');
    }
  }

  async calculateRefundAmount(requestData: any): Promise<RefundCalculationResult> {
    // Mock calculation based on policies
    const eligibleAmount = requestData.requestedAmount;
    const refundPercentage = 90; // Based on withdrawal timing
    const fees = 50; // Processing fee
    const netRefundAmount = (eligibleAmount * refundPercentage / 100) - fees;

    return {
      eligibleAmount,
      refundPercentage,
      fees,
      netRefundAmount,
      calculation: `${eligibleAmount} * ${refundPercentage}% - ${fees} = ${netRefundAmount}`,
      appliedRules: ['Standard withdrawal policy', 'Processing fee rule'],
      warnings: []
    };
  }

  private async determineApprovalWorkflow(requestData: any, calculation: RefundCalculationResult): Promise<ApprovalStep[]> {
    const workflow: ApprovalStep[] = [];

    // Determine required approvals based on amount and type
    if (calculation.netRefundAmount > 1000) {
      workflow.push({
        id: this.generateId('step'),
        approvalLevel: ApprovalLevel.SUPERVISOR,
        requiredRole: 'financial_supervisor',
        status: 'pending',
        submittedDate: new Date()
      });
    }

    if (calculation.netRefundAmount > 5000) {
      workflow.push({
        id: this.generateId('step'),
        approvalLevel: ApprovalLevel.DIRECTOR,
        requiredRole: 'financial_director',
        status: 'pending',
        submittedDate: new Date()
      });
    }

    return workflow;
  }

  private determinePriority(requestData: any): 'low' | 'normal' | 'high' | 'urgent' {
    if (requestData.refundReason === RefundReason.MEDICAL_WITHDRAWAL) return 'urgent';
    if (requestData.refundReason === RefundReason.ADMINISTRATIVE_ERROR) return 'high';
    if (requestData.requestedAmount > 10000) return 'high';
    return 'normal';
  }

  private calculateDueDate(refundType: RefundType): Date {
    const dueDate = new Date();
    
    switch (refundType) {
      case RefundType.TUITION:
        dueDate.setDate(dueDate.getDate() + 14); // 14 business days
        break;
      case RefundType.FEES:
        dueDate.setDate(dueDate.getDate() + 7); // 7 business days
        break;
      default:
        dueDate.setDate(dueDate.getDate() + 10); // 10 business days
    }
    
    return dueDate;
  }

  private async validateStatusTransition(currentStatus: RefundStatus, newStatus: RefundStatus): Promise<void> {
    const validTransitions: Record<RefundStatus, RefundStatus[]> = {
      [RefundStatus.PENDING]: [RefundStatus.UNDER_REVIEW, RefundStatus.CANCELLED, RefundStatus.APPROVED],
      [RefundStatus.UNDER_REVIEW]: [RefundStatus.APPROVED, RefundStatus.REJECTED, RefundStatus.CANCELLED],
      [RefundStatus.APPROVED]: [RefundStatus.PROCESSING, RefundStatus.CANCELLED],
      [RefundStatus.PROCESSING]: [RefundStatus.COMPLETED, RefundStatus.FAILED],
      [RefundStatus.REJECTED]: [],
      [RefundStatus.COMPLETED]: [],
      [RefundStatus.FAILED]: [RefundStatus.PROCESSING],
      [RefundStatus.CANCELLED]: []
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new BadRequestException(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }
  }

  private async executeRefundPayment(request: RefundRequest): Promise<{ success: boolean; message: string; transactionId?: string }> {
    try {
      // Mock payment processing
      const success = Math.random() > 0.05; // 95% success rate

      if (success) {
        return {
          success: true,
          message: 'Refund processed successfully',
          transactionId: this.generateId('txn')
        };
      } else {
        return {
          success: false,
          message: 'Payment gateway error - will retry'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: `Payment processing failed: ${error.message}`
      };
    }
  }

  private async generateBankFile(batchId: string, refundIds: string[]): Promise<string> {
    // Generate ACH file for bank processing
    const fileName = `refund_batch_${batchId}_${new Date().toISOString().split('T')[0]}.ach`;
    // Implementation would generate actual bank file
    return fileName;
  }

  private async sendNotification(refundId: string, template: string): Promise<void> {
    // Implementation would send actual notifications
    console.log(`Sending notification for refund ${refundId} using template ${template}`);
  }

  private async getRefundPolicy(policyId: string): Promise<RefundPolicy> {
    // Mock implementation
    return {
      id: policyId,
      name: 'Standard Policy',
      description: 'Standard refund policy',
      policyType: PolicyType.TUITION_REFUND,
      refundType: RefundType.TUITION,
      isActive: true,
      effectiveDate: new Date(),
      rules: [],
      approvalRequirements: [],
      documentRequirements: [],
      timelineRequirements: [],
      calculationRules: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private async evaluateRules(rules: RefundRule[], data: any): Promise<{ eligible: boolean; violations: string[] }> {
    return { eligible: true, violations: [] };
  }

  private async applyCalculationRules(rules: CalculationRule[], data: any): Promise<number> {
    return data.requestedAmount * 0.9; // 90% refund
  }

  private async determineRequiredApprovals(requirements: ApprovalRequirement[], data: any): Promise<ApprovalLevel[]> {
    return [ApprovalLevel.SUPERVISOR];
  }

  private async buildTimeline(requirements: TimelineRequirement[]): Promise<Record<string, Date>> {
    const timeline: Record<string, Date> = {};
    const baseDate = new Date();
    
    requirements.forEach(req => {
      const date = new Date(baseDate);
      date.setDate(date.getDate() + req.businessDaysFromRequest);
      timeline[req.milestone] = date;
    });
    
    return timeline;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}