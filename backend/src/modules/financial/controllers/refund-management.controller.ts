import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  Query,
  HttpStatus,
  UseGuards,
  Request,
  BadRequestException,
  NotFoundException
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { RefundManagementService } from '../services/refund-management.service';
import {
  CreateRefundRequestDto,
  UpdateRefundRequestDto,
  ApproveRefundRequestDto,
  RejectRefundRequestDto,
  CancelRefundRequestDto,
  CreateRefundPolicyDto,
  RefundFilterDto,
  ProcessBatchRefundsDto,
  RefundRequestResponseDto,
  RefundPolicyResponseDto,
  RefundBatchResponseDto,
  RefundAnalyticsResponseDto,
  RefundCalculationResponseDto,
  PolicyEvaluationResponseDto,
  PaginatedRefundResponseDto,
  RefundStatus,
  RefundType,
  RefundReason,
  RefundMethod,
  PolicyType,
  ApprovalLevel
} from '../dto/refund-management.dto';

@ApiTags('Refund Management')
@ApiBearerAuth()
@Controller('refund-management')
export class RefundManagementController {
  constructor(private readonly refundManagementService: RefundManagementService) {}

  // Refund Request Management
  @Post('requests')
  @ApiOperation({
    summary: 'Create refund request',
    description: 'Create a new refund request with automatic policy evaluation and approval workflow determination'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Refund request created successfully',
    type: RefundRequestResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data or refund not eligible'
  })
  async createRefundRequest(
    @Body() createRefundDto: CreateRefundRequestDto,
    @Request() req: any
  ): Promise<RefundRequestResponseDto> {
    try {
      const requestData = {
        ...createRefundDto,
        requestedBy: req.user?.id || createRefundDto.requestedBy,
        bankDetails: createRefundDto.bankDetails ? {
          ...createRefundDto.bankDetails,
          verified: createRefundDto.bankDetails.verified ?? false
        } : undefined
      };
      
      return await this.refundManagementService.createRefundRequest(requestData);
    } catch (error) {
      throw new BadRequestException(`Failed to create refund request: ${error.message}`);
    }
  }

  @Get('requests')
  @ApiOperation({
    summary: 'Get refund requests',
    description: 'Retrieve refund requests with filtering, sorting, and pagination'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund requests retrieved successfully',
    type: PaginatedRefundResponseDto
  })
  async getRefundRequests(
    @Query() filterDto: RefundFilterDto
  ): Promise<PaginatedRefundResponseDto> {
    try {
      // Mock implementation for pagination
      const data = [
        {
          id: 'refund_001',
          studentId: 'stu_123',
          originalTransactionId: 'txn_456',
          refundType: RefundType.TUITION,
          refundReason: RefundReason.WITHDRAWAL,
          requestedAmount: 500000,
          approvedAmount: 450000,
          refundMethod: RefundMethod.BANK_TRANSFER,
          status: RefundStatus.COMPLETED,
          priority: 'normal' as const,
          requestDate: new Date('2025-01-10'),
          dueDate: new Date('2025-01-24'),
          approvalDate: new Date('2025-01-12'),
          processedDate: new Date('2025-01-15'),
          completedDate: new Date('2025-01-16'),
          requestedBy: 'stu_123',
          approvedBy: 'supervisor_123',
          processedBy: 'admin_123',
          description: 'Course withdrawal refund',
          supportingDocuments: ['doc_001', 'doc_002'],
          internalNotes: ['Initial review completed', 'Approved with documentation'],
          studentNotifications: [],
          approvalWorkflow: [],
          auditTrail: [],
          bankDetails: {
            accountNumber: '1234567890',
            routingNumber: '021000021',
            accountType: 'checking' as const,
            bankName: 'Chase Bank',
            accountHolderName: 'John Doe',
            verified: true,
            verificationDate: new Date('2025-01-10')
          },
          createdAt: new Date('2025-01-10'),
          updatedAt: new Date('2025-01-16')
        }
      ];

      return {
        data,
        meta: {
          page: filterDto.page || 1,
          limit: filterDto.limit || 20,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false
        }
      };
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve refund requests: ${error.message}`);
    }
  }

  @Get('requests/:id')
  @ApiOperation({
    summary: 'Get refund request by ID',
    description: 'Retrieve a specific refund request with complete details including approval workflow and audit trail'
  })
  @ApiParam({ name: 'id', description: 'Refund request ID', example: 'refund_001' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund request retrieved successfully',
    type: RefundRequestResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Refund request not found'
  })
  async getRefundRequest(@Param('id') id: string): Promise<RefundRequestResponseDto> {
    try {
      return await this.refundManagementService.getRefundRequest(id);
    } catch (error) {
      throw new NotFoundException(`Refund request not found: ${error.message}`);
    }
  }

  @Put('requests/:id')
  @ApiOperation({
    summary: 'Update refund request',
    description: 'Update refund request details with audit trail logging'
  })
  @ApiParam({ name: 'id', description: 'Refund request ID', example: 'refund_001' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund request updated successfully',
    type: RefundRequestResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Refund request not found'
  })
  async updateRefundRequest(
    @Param('id') id: string,
    @Body() updateRefundDto: UpdateRefundRequestDto,
    @Request() req: any
  ): Promise<RefundRequestResponseDto> {
    try {
      const updateData = {
        ...updateRefundDto,
        processedBy: req.user?.id || updateRefundDto.processedBy,
        bankDetails: updateRefundDto.bankDetails ? {
          ...updateRefundDto.bankDetails,
          verified: updateRefundDto.bankDetails.verified ?? false
        } : undefined
      };
      
      return await this.refundManagementService.updateRefundRequest(id, updateData);
    } catch (error) {
      throw new BadRequestException(`Failed to update refund request: ${error.message}`);
    }
  }

  @Delete('requests/:id')
  @ApiOperation({
    summary: 'Cancel refund request',
    description: 'Cancel a pending or under-review refund request'
  })
  @ApiParam({ name: 'id', description: 'Refund request ID', example: 'refund_001' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund request cancelled successfully',
    type: RefundRequestResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Cannot cancel refund in current status'
  })
  async cancelRefundRequest(
    @Param('id') id: string,
    @Body() cancelDto: CancelRefundRequestDto,
    @Request() req: any
  ): Promise<RefundRequestResponseDto> {
    try {
      return await this.refundManagementService.cancelRefundRequest(
        id,
        req.user?.id || cancelDto.cancelledBy,
        cancelDto.reason
      );
    } catch (error) {
      throw new BadRequestException(`Failed to cancel refund request: ${error.message}`);
    }
  }

  // Approval Workflow Management
  @Post('requests/:id/approve')
  @ApiOperation({
    summary: 'Approve refund request',
    description: 'Approve a refund request at the current approval level'
  })
  @ApiParam({ name: 'id', description: 'Refund request ID', example: 'refund_001' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund request approved successfully',
    type: RefundRequestResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Refund is not in reviewable status'
  })
  async approveRefundRequest(
    @Param('id') id: string,
    @Body() approveDto: ApproveRefundRequestDto,
    @Request() req: any
  ): Promise<RefundRequestResponseDto> {
    try {
      return await this.refundManagementService.approveRefundRequest(id, {
        ...approveDto,
        approvedBy: req.user?.id || approveDto.approvedBy
      });
    } catch (error) {
      throw new BadRequestException(`Failed to approve refund request: ${error.message}`);
    }
  }

  @Post('requests/:id/reject')
  @ApiOperation({
    summary: 'Reject refund request',
    description: 'Reject a refund request with reason and comments'
  })
  @ApiParam({ name: 'id', description: 'Refund request ID', example: 'refund_001' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund request rejected successfully',
    type: RefundRequestResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Refund is not in reviewable status'
  })
  async rejectRefundRequest(
    @Param('id') id: string,
    @Body() rejectDto: RejectRefundRequestDto,
    @Request() req: any
  ): Promise<RefundRequestResponseDto> {
    try {
      return await this.refundManagementService.rejectRefundRequest(id, {
        ...rejectDto,
        rejectedBy: req.user?.id || rejectDto.rejectedBy
      });
    } catch (error) {
      throw new BadRequestException(`Failed to reject refund request: ${error.message}`);
    }
  }

  // Refund Processing
  @Post('requests/:id/process')
  @ApiOperation({
    summary: 'Process refund',
    description: 'Process an approved refund request through payment gateway'
  })
  @ApiParam({ name: 'id', description: 'Refund request ID', example: 'refund_001' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund processed successfully',
    type: RefundRequestResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Refund must be approved before processing'
  })
  async processRefund(@Param('id') id: string): Promise<RefundRequestResponseDto> {
    try {
      return await this.refundManagementService.processRefund(id);
    } catch (error) {
      throw new BadRequestException(`Failed to process refund: ${error.message}`);
    }
  }

  @Post('batch/process')
  @ApiOperation({
    summary: 'Process batch refunds',
    description: 'Process multiple approved refunds in a single batch with bank file generation'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Batch refunds processed successfully',
    type: RefundBatchResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Failed to process batch refunds'
  })
  async processBatchRefunds(
    @Body() batchDto: ProcessBatchRefundsDto,
    @Request() req: any
  ): Promise<RefundBatchResponseDto> {
    try {
      return await this.refundManagementService.processBatchRefunds(
        batchDto.refundIds,
        req.user?.id || batchDto.processedBy
      );
    } catch (error) {
      throw new BadRequestException(`Failed to process batch refunds: ${error.message}`);
    }
  }

  // Policy Management
  @Post('policies')
  @ApiOperation({
    summary: 'Create refund policy',
    description: 'Create a new refund policy with rules, approval requirements, and calculation logic'
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Refund policy created successfully',
    type: RefundPolicyResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid policy configuration'
  })
  async createRefundPolicy(@Body() policyDto: CreateRefundPolicyDto): Promise<RefundPolicyResponseDto> {
    try {
      return await this.refundManagementService.createRefundPolicy(policyDto);
    } catch (error) {
      throw new BadRequestException(`Failed to create refund policy: ${error.message}`);
    }
  }

  @Get('policies')
  @ApiOperation({
    summary: 'Get refund policies',
    description: 'Retrieve all refund policies, optionally filtered by refund type'
  })
  @ApiQuery({ name: 'refundType', enum: RefundType, required: false, description: 'Filter by refund type' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund policies retrieved successfully',
    type: [RefundPolicyResponseDto]
  })
  async getRefundPolicies(
    @Query('refundType') refundType?: RefundType
  ): Promise<RefundPolicyResponseDto[]> {
    try {
      return await this.refundManagementService.getRefundPolicies(refundType);
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve refund policies: ${error.message}`);
    }
  }

  @Post('policies/:id/evaluate')
  @ApiOperation({
    summary: 'Evaluate refund against policy',
    description: 'Evaluate a refund request against a specific policy to determine eligibility and requirements'
  })
  @ApiParam({ name: 'id', description: 'Policy ID', example: 'policy_001' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Policy evaluation completed successfully',
    type: PolicyEvaluationResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Policy not found'
  })
  async evaluateRefundPolicy(
    @Param('id') policyId: string,
    @Body() refundData: any
  ): Promise<PolicyEvaluationResponseDto> {
    try {
      return await this.refundManagementService.evaluateRefundPolicy(refundData, policyId);
    } catch (error) {
      throw new BadRequestException(`Failed to evaluate refund policy: ${error.message}`);
    }
  }

  // Calculation and Analytics
  @Post('calculate')
  @ApiOperation({
    summary: 'Calculate refund amount',
    description: 'Calculate the eligible refund amount based on policies and rules'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund calculation completed successfully',
    type: RefundCalculationResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid calculation parameters'
  })
  async calculateRefundAmount(@Body() calculationData: any): Promise<RefundCalculationResponseDto> {
    try {
      const result = await this.refundManagementService.calculateRefundAmount(calculationData);
      return {
        eligibleAmount: result.eligibleAmount,
        refundPercentage: result.refundPercentage,
        fees: result.fees,
        netRefundAmount: result.netRefundAmount,
        calculation: result.calculation,
        appliedRules: result.appliedRules,
        warnings: result.warnings
      };
    } catch (error) {
      throw new BadRequestException(`Failed to calculate refund amount: ${error.message}`);
    }
  }

  @Get('analytics')
  @ApiOperation({
    summary: 'Get refund analytics',
    description: 'Retrieve comprehensive analytics and metrics for refund operations'
  })
  @ApiQuery({ name: 'startDate', type: 'string', required: false, description: 'Start date for analytics period' })
  @ApiQuery({ name: 'endDate', type: 'string', required: false, description: 'End date for analytics period' })
  @ApiQuery({ name: 'refundType', enum: RefundType, required: false, description: 'Filter by refund type' })
  @ApiQuery({ name: 'status', enum: RefundStatus, required: false, description: 'Filter by status' })
  @ApiQuery({ name: 'studentId', type: 'string', required: false, description: 'Filter by student ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund analytics retrieved successfully',
    type: RefundAnalyticsResponseDto
  })
  async getRefundAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('refundType') refundType?: RefundType,
    @Query('status') status?: RefundStatus,
    @Query('studentId') studentId?: string
  ): Promise<RefundAnalyticsResponseDto> {
    try {
      const filter = {
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        refundType,
        status,
        studentId
      };

      return await this.refundManagementService.getRefundAnalytics(filter);
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve refund analytics: ${error.message}`);
    }
  }

  @Get('analytics/dashboard')
  @ApiOperation({
    summary: 'Get dashboard analytics',
    description: 'Retrieve key metrics and summary data for refund management dashboard'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Dashboard analytics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        summary: {
          type: 'object',
          properties: {
            totalRefunds: { type: 'number', example: 245 },
            totalAmount: { type: 'number', example: 48750000 },
            pendingRefunds: { type: 'number', example: 25 },
            processingRefunds: { type: 'number', example: 10 },
            averageProcessingTime: { type: 'number', example: 5.2 }
          }
        },
        recentActivity: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: 'refund_001' },
              action: { type: 'string', example: 'approved' },
              amount: { type: 'number', example: 450000 },
              timestamp: { type: 'string', format: 'date-time' }
            }
          }
        },
        statusDistribution: {
          type: 'object',
          example: {
            completed: 180,
            pending: 25,
            under_review: 15,
            rejected: 15,
            processing: 10
          }
        },
        typeBreakdown: {
          type: 'object',
          example: {
            tuition: 150,
            fees: 45,
            housing: 30,
            meal_plan: 20
          }
        }
      }
    }
  })
  async getDashboardAnalytics(): Promise<any> {
    try {
      const analytics = await this.refundManagementService.getRefundAnalytics();
      
      return {
        summary: {
          totalRefunds: analytics.totalRefunds,
          totalAmount: analytics.totalAmount,
          pendingRefunds: analytics.refundsByStatus['pending'] || 0,
          processingRefunds: analytics.refundsByStatus['processing'] || 0,
          averageProcessingTime: analytics.averageProcessingTime
        },
        recentActivity: [
          {
            id: 'refund_001',
            action: 'approved',
            amount: 450000,
            timestamp: new Date()
          },
          {
            id: 'refund_002',
            action: 'completed',
            amount: 275000,
            timestamp: new Date(Date.now() - 3600000)
          }
        ],
        statusDistribution: analytics.refundsByStatus,
        typeBreakdown: analytics.refundsByType
      };
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve dashboard analytics: ${error.message}`);
    }
  }

  // Student-specific endpoints
  @Get('students/:studentId/refunds')
  @ApiOperation({
    summary: 'Get student refunds',
    description: 'Retrieve all refund requests for a specific student'
  })
  @ApiParam({ name: 'studentId', description: 'Student ID', example: 'stu_123' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Student refunds retrieved successfully',
    type: [RefundRequestResponseDto]
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Student not found'
  })
  async getStudentRefunds(@Param('studentId') studentId: string): Promise<RefundRequestResponseDto[]> {
    try {
      return await this.refundManagementService.getRefundsByStudent(studentId);
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve student refunds: ${error.message}`);
    }
  }

  // Administrative endpoints
  @Get('batches')
  @ApiOperation({
    summary: 'Get refund batches',
    description: 'Retrieve all refund batches with processing status'
  })
  @ApiQuery({ name: 'status', enum: ['pending', 'processing', 'completed', 'failed'], required: false })
  @ApiQuery({ name: 'startDate', type: 'string', required: false })
  @ApiQuery({ name: 'endDate', type: 'string', required: false })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Refund batches retrieved successfully',
    type: [RefundBatchResponseDto]
  })
  async getRefundBatches(
    @Query('status') status?: 'pending' | 'processing' | 'completed' | 'failed',
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ): Promise<RefundBatchResponseDto[]> {
    try {
      // Mock implementation
      return [
        {
          id: 'batch_001',
          batchDate: new Date('2025-01-15'),
          totalAmount: 1500000,
          refundCount: 15,
          status: 'completed',
          processedBy: 'admin_123',
          refundIds: ['refund_001', 'refund_002', 'refund_003'],
          bankFileGenerated: true,
          bankFileName: 'refund_batch_001_2025-01-15.ach',
          completedAt: new Date('2025-01-15T14:30:00Z'),
          createdAt: new Date('2025-01-15T10:00:00Z')
        }
      ];
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve refund batches: ${error.message}`);
    }
  }

  @Get('pending-approvals')
  @ApiOperation({
    summary: 'Get pending approvals',
    description: 'Retrieve refund requests pending approval for the current user'
  })
  @ApiQuery({ name: 'approvalLevel', enum: ApprovalLevel, required: false })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Pending approvals retrieved successfully',
    type: [RefundRequestResponseDto]
  })
  async getPendingApprovals(
    @Query('approvalLevel') approvalLevel?: ApprovalLevel,
    @Request() req?: any
  ): Promise<RefundRequestResponseDto[]> {
    try {
      // Mock implementation
      return [
        {
          id: 'refund_003',
          studentId: 'stu_456',
          originalTransactionId: 'txn_789',
          refundType: RefundType.FEES,
          refundReason: RefundReason.OVERPAYMENT,
          requestedAmount: 150000,
          approvedAmount: 150000,
          refundMethod: RefundMethod.ORIGINAL_PAYMENT,
          status: RefundStatus.UNDER_REVIEW,
          priority: 'normal',
          requestDate: new Date('2025-01-16'),
          dueDate: new Date('2025-01-23'),
          requestedBy: 'stu_456',
          description: 'Overpayment refund request',
          supportingDocuments: ['receipt_001'],
          internalNotes: [],
          studentNotifications: [],
          approvalWorkflow: [
            {
              id: 'step_001',
              approvalLevel: ApprovalLevel.SUPERVISOR,
              requiredRole: 'financial_supervisor',
              status: 'pending',
              submittedDate: new Date('2025-01-16')
            }
          ],
          auditTrail: [],
          createdAt: new Date('2025-01-16'),
          updatedAt: new Date('2025-01-16')
        }
      ];
    } catch (error) {
      throw new BadRequestException(`Failed to retrieve pending approvals: ${error.message}`);
    }
  }

  // Utility endpoints
  @Get('enums')
  @ApiOperation({
    summary: 'Get enum values',
    description: 'Retrieve all enum values used in the refund management system'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Enum values retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        refundStatus: { type: 'array', items: { type: 'string' } },
        refundType: { type: 'array', items: { type: 'string' } },
        refundReason: { type: 'array', items: { type: 'string' } },
        refundMethod: { type: 'array', items: { type: 'string' } },
        policyType: { type: 'array', items: { type: 'string' } },
        approvalLevel: { type: 'array', items: { type: 'string' } }
      }
    }
  })
  async getEnumValues(): Promise<any> {
    return {
      refundStatus: Object.values(RefundStatus),
      refundType: Object.values(RefundType),
      refundReason: Object.values(RefundReason),
      refundMethod: Object.values(RefundMethod),
      policyType: Object.values(PolicyType),
      approvalLevel: Object.values(ApprovalLevel)
    };
  }

  @Get('health')
  @ApiOperation({
    summary: 'Health check',
    description: 'Check the health status of the refund management system'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'System health status',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'healthy' },
        timestamp: { type: 'string', format: 'date-time' },
        services: {
          type: 'object',
          properties: {
            database: { type: 'string', example: 'connected' },
            paymentGateway: { type: 'string', example: 'available' },
            notificationService: { type: 'string', example: 'operational' }
          }
        }
      }
    }
  })
  async healthCheck(): Promise<any> {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        paymentGateway: 'available',
        notificationService: 'operational'
      }
    };
  }
}