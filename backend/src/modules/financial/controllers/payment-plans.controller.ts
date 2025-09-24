import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete,
  Param, 
  Query, 
  Body, 
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  ValidationPipe
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiParam,
  ApiQuery,
  ApiBody
} from '@nestjs/swagger';

import { PaymentPlansService, PlanType, PaymentPlanStatus } from '../services/payment-plans.service';
import {
  CreatePaymentPlanDto,
  UpdatePaymentPlanDto,
  PaymentPlanResponseDto,
  InstallmentResponseDto,
  ProcessInstallmentPaymentDto,
  CreatePlanTemplateDto,
  PaymentPlanTemplateResponseDto,
  SetupAutoPayDto,
  AutoPayResponseDto,
  RequestPlanModificationDto,
  PlanModificationResponseDto,
  PlanCalculationRequestDto,
  PlanCalculationResponseDto,
  PlanAnalyticsResponseDto,
  GetPaymentPlansQueryDto,
  AutoPayProcessResponseDto
} from '../dto/payment-plans.dto';

@ApiTags('Payment Plans & Installments')
@Controller('financial/payment-plans')
export class PaymentPlansController {
  constructor(
    private readonly paymentPlansService: PaymentPlansService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create a new payment plan',
    description: 'Create a new payment plan for a student with specified terms and conditions'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Payment plan created successfully',
    type: PaymentPlanResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid payment plan data' 
  })
  @ApiBody({ 
    type: CreatePaymentPlanDto,
    description: 'Payment plan creation data'
  })
  async createPaymentPlan(
    @Body(new ValidationPipe({ transform: true })) createPlanDto: CreatePaymentPlanDto
  ): Promise<PaymentPlanResponseDto> {
    const planData = {
      ...createPlanDto,
      startDate: new Date(createPlanDto.startDate)
    };
    
    return await this.paymentPlansService.createPaymentPlan(planData);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment plans',
    description: 'Retrieve payment plans with optional filtering and pagination'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment plans retrieved successfully',
    type: [PaymentPlanResponseDto]
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid query parameters' 
  })
  async getPaymentPlans(
    @Query(new ValidationPipe({ transform: true })) query: GetPaymentPlansQueryDto
  ): Promise<PaymentPlanResponseDto[]> {
    if (query.studentId) {
      return await this.paymentPlansService.getStudentPaymentPlans(query.studentId);
    }
    
    // Mock implementation for general plans listing
    return [
      {
        id: 'plan_001',
        studentId: 'stu_001',
        planType: PlanType.TUITION,
        title: 'Spring 2025 Tuition Payment Plan',
        description: 'Monthly payment plan for spring semester tuition',
        totalAmount: 15000,
        downPayment: 3000,
        remainingBalance: 6000,
        numberOfInstallments: 4,
        paymentFrequency: 'monthly' as any,
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-05-01'),
        status: PaymentPlanStatus.ACTIVE,
        interestRate: 3.5,
        interestType: 'simple' as any,
        setupFee: 50,
        lateFeeAmount: 25,
        lateFeeGracePeriod: 5,
        autoPayEnabled: true,
        createdAt: new Date('2024-12-01'),
        updatedAt: new Date(),
        activatedAt: new Date('2024-12-01')
      }
    ];
  }

  @Get(':planId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment plan by ID',
    description: 'Retrieve detailed information about a specific payment plan'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment plan retrieved successfully',
    type: PaymentPlanResponseDto
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Payment plan not found' 
  })
  @ApiParam({ 
    name: 'planId', 
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  async getPaymentPlan(
    @Param('planId') planId: string
  ): Promise<PaymentPlanResponseDto> {
    return await this.paymentPlansService.getPaymentPlan(planId);
  }

  @Put(':planId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Update payment plan',
    description: 'Update payment plan details and status'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment plan updated successfully',
    type: PaymentPlanResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid update data' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Payment plan not found' 
  })
  @ApiParam({ 
    name: 'planId', 
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  @ApiBody({ 
    type: UpdatePaymentPlanDto,
    description: 'Payment plan update data'
  })
  async updatePaymentPlan(
    @Param('planId') planId: string,
    @Body(new ValidationPipe({ transform: true })) updatePlanDto: UpdatePaymentPlanDto
  ): Promise<PaymentPlanResponseDto> {
    return await this.paymentPlansService.updatePaymentPlan(planId, updatePlanDto);
  }

  @Delete(':planId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Cancel payment plan',
    description: 'Cancel a payment plan and all pending installments'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment plan cancelled successfully',
    type: PaymentPlanResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Cannot cancel plan' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Payment plan not found' 
  })
  @ApiParam({ 
    name: 'planId', 
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  @ApiQuery({ 
    name: 'reason', 
    description: 'Reason for cancellation',
    example: 'Student withdrawal'
  })
  async cancelPaymentPlan(
    @Param('planId') planId: string,
    @Query('reason') reason: string
  ): Promise<PaymentPlanResponseDto> {
    return await this.paymentPlansService.cancelPaymentPlan(planId, reason || 'No reason provided');
  }

  // Installment Management
  @Get(':planId/installments')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment plan installments',
    description: 'Retrieve all installments for a payment plan'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Installments retrieved successfully',
    type: [InstallmentResponseDto]
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Payment plan not found' 
  })
  @ApiParam({ 
    name: 'planId', 
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  async getInstallments(
    @Param('planId') planId: string
  ): Promise<InstallmentResponseDto[]> {
    return await this.paymentPlansService.getInstallments(planId);
  }

  @Post('installments/:installmentId/payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Process installment payment',
    description: 'Process payment for a specific installment'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment processed successfully',
    type: InstallmentResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid payment data or insufficient amount' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Installment not found' 
  })
  @ApiParam({ 
    name: 'installmentId', 
    description: 'Installment ID',
    example: 'inst_12345'
  })
  @ApiBody({ 
    type: ProcessInstallmentPaymentDto,
    description: 'Payment processing data'
  })
  async processInstallmentPayment(
    @Param('installmentId') installmentId: string,
    @Body(new ValidationPipe({ transform: true })) paymentDto: ProcessInstallmentPaymentDto
  ): Promise<InstallmentResponseDto> {
    return await this.paymentPlansService.processInstallmentPayment(installmentId, paymentDto);
  }

  @Post('installments/:installmentId/late-fee')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Apply late fee to installment',
    description: 'Apply late fee to an overdue installment'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Late fee applied successfully',
    type: InstallmentResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Cannot apply late fee' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Installment not found' 
  })
  @ApiParam({ 
    name: 'installmentId', 
    description: 'Installment ID',
    example: 'inst_12345'
  })
  async applyLateFee(
    @Param('installmentId') installmentId: string
  ): Promise<InstallmentResponseDto> {
    return await this.paymentPlansService.applyLateFee(installmentId);
  }

  // Payment Plan Templates
  @Post('templates')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create payment plan template',
    description: 'Create a reusable payment plan template'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Template created successfully',
    type: PaymentPlanTemplateResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid template data' 
  })
  @ApiBody({ 
    type: CreatePlanTemplateDto,
    description: 'Template creation data'
  })
  async createPlanTemplate(
    @Body(new ValidationPipe({ transform: true })) createTemplateDto: CreatePlanTemplateDto
  ): Promise<PaymentPlanTemplateResponseDto> {
    return await this.paymentPlansService.createPlanTemplate(createTemplateDto);
  }

  @Get('templates/list')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment plan templates',
    description: 'Retrieve available payment plan templates'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Templates retrieved successfully',
    type: [PaymentPlanTemplateResponseDto]
  })
  @ApiQuery({ 
    name: 'planType', 
    required: false,
    enum: PlanType,
    description: 'Filter by plan type'
  })
  async getPlanTemplates(
    @Query('planType') planType?: PlanType
  ): Promise<PaymentPlanTemplateResponseDto[]> {
    return await this.paymentPlansService.getPlanTemplates(planType);
  }

  // Auto-Pay Management
  @Post('autopay/setup')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Setup auto-pay for payment plan',
    description: 'Configure automatic payment processing for a payment plan'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Auto-pay setup successfully',
    type: AutoPayResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid auto-pay configuration' 
  })
  @ApiBody({ 
    type: SetupAutoPayDto,
    description: 'Auto-pay setup data'
  })
  async setupAutoPay(
    @Body(new ValidationPipe({ transform: true })) setupDto: SetupAutoPayDto
  ): Promise<AutoPayResponseDto> {
    return await this.paymentPlansService.setupAutoPay(setupDto);
  }

  @Post('autopay/:autoPayId/process')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Process auto-pay',
    description: 'Manually trigger auto-pay processing for testing or retry'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Auto-pay processed',
    type: AutoPayProcessResponseDto
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Auto-pay setup not found' 
  })
  @ApiParam({ 
    name: 'autoPayId', 
    description: 'Auto-pay setup ID',
    example: 'autopay_12345'
  })
  async processAutoPay(
    @Param('autoPayId') autoPayId: string
  ): Promise<AutoPayProcessResponseDto> {
    return await this.paymentPlansService.processAutoPay(autoPayId);
  }

  // Plan Modifications
  @Post('modifications/request')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Request payment plan modification',
    description: 'Submit a request to modify an existing payment plan'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Modification request submitted successfully',
    type: PlanModificationResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid modification request' 
  })
  @ApiBody({ 
    type: RequestPlanModificationDto,
    description: 'Modification request data'
  })
  async requestPlanModification(
    @Body(new ValidationPipe({ transform: true })) modificationDto: RequestPlanModificationDto
  ): Promise<PlanModificationResponseDto> {
    return await this.paymentPlansService.requestPlanModification(modificationDto);
  }

  @Put('modifications/:modificationId/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Approve payment plan modification',
    description: 'Approve a pending payment plan modification request'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Modification approved successfully',
    type: PlanModificationResponseDto
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Modification request not found' 
  })
  @ApiParam({ 
    name: 'modificationId', 
    description: 'Modification request ID',
    example: 'mod_12345'
  })
  @ApiQuery({ 
    name: 'approvedBy', 
    description: 'User ID approving the modification',
    example: 'admin_12345'
  })
  async approvePlanModification(
    @Param('modificationId') modificationId: string,
    @Query('approvedBy') approvedBy: string
  ): Promise<PlanModificationResponseDto> {
    return await this.paymentPlansService.approvePlanModification(modificationId, approvedBy);
  }

  // Payment Plan Calculations
  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Calculate payment plan',
    description: 'Calculate payment schedule and totals for given plan parameters'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment plan calculated successfully',
    type: PlanCalculationResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid calculation parameters' 
  })
  @ApiBody({ 
    type: PlanCalculationRequestDto,
    description: 'Calculation parameters'
  })
  async calculatePaymentPlan(
    @Body(new ValidationPipe({ transform: true })) calculationDto: PlanCalculationRequestDto
  ): Promise<PlanCalculationResponseDto> {
    const planData = {
      ...calculationDto,
      startDate: new Date(calculationDto.startDate)
    };
    
    return await this.paymentPlansService.calculatePaymentPlan(planData);
  }

  // Analytics and Reporting
  @Get('analytics/overview')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment plan analytics',
    description: 'Retrieve comprehensive analytics about payment plans'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Analytics retrieved successfully',
    type: PlanAnalyticsResponseDto
  })
  @ApiQuery({ 
    name: 'startDate', 
    required: false,
    description: 'Start date for analytics (YYYY-MM-DD)',
    example: '2025-01-01'
  })
  @ApiQuery({ 
    name: 'endDate', 
    required: false,
    description: 'End date for analytics (YYYY-MM-DD)',
    example: '2025-12-31'
  })
  @ApiQuery({ 
    name: 'planType', 
    required: false,
    enum: PlanType,
    description: 'Filter by plan type'
  })
  @ApiQuery({ 
    name: 'status', 
    required: false,
    enum: PaymentPlanStatus,
    description: 'Filter by plan status'
  })
  async getPlanAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('planType') planType?: PlanType,
    @Query('status') status?: PaymentPlanStatus
  ): Promise<PlanAnalyticsResponseDto> {
    const filter: any = {};
    
    if (startDate) filter.startDate = new Date(startDate);
    if (endDate) filter.endDate = new Date(endDate);
    if (planType) filter.planType = planType;
    if (status) filter.status = status;
    
    return await this.paymentPlansService.getPlanAnalytics(filter);
  }

  @Get('student/:studentId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get student payment plans',
    description: 'Retrieve all payment plans for a specific student'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Student payment plans retrieved successfully',
    type: [PaymentPlanResponseDto]
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Student not found' 
  })
  @ApiParam({ 
    name: 'studentId', 
    description: 'Student ID',
    example: 'stu_12345'
  })
  async getStudentPaymentPlans(
    @Param('studentId') studentId: string
  ): Promise<PaymentPlanResponseDto[]> {
    return await this.paymentPlansService.getStudentPaymentPlans(studentId);
  }

  // Additional utility endpoints
  @Get(':planId/summary')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment plan summary',
    description: 'Get a summary of payment plan status and progress'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Plan summary retrieved successfully'
  })
  @ApiParam({ 
    name: 'planId', 
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  async getPaymentPlanSummary(
    @Param('planId') planId: string
  ): Promise<any> {
    const [plan, installments] = await Promise.all([
      this.paymentPlansService.getPaymentPlan(planId),
      this.paymentPlansService.getInstallments(planId)
    ]);

    const paidInstallments = installments.filter(i => i.status === 'paid').length;
    const totalPaid = installments
      .filter(i => i.status === 'paid')
      .reduce((sum, i) => sum + i.amount, 0);
    
    return {
      planId: plan.id,
      title: plan.title,
      status: plan.status,
      totalAmount: plan.totalAmount,
      downPayment: plan.downPayment,
      remainingBalance: plan.remainingBalance,
      progress: {
        installmentsPaid: paidInstallments,
        totalInstallments: plan.numberOfInstallments,
        amountPaid: totalPaid,
        percentComplete: (paidInstallments / plan.numberOfInstallments) * 100
      },
      nextDueDate: installments.find(i => i.status === 'due' || i.status === 'pending')?.dueDate,
      nextDueAmount: installments.find(i => i.status === 'due' || i.status === 'pending')?.amount
    };
  }

  @Get(':planId/payment-history')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment plan payment history',
    description: 'Retrieve complete payment history for a payment plan'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment history retrieved successfully'
  })
  @ApiParam({ 
    name: 'planId', 
    description: 'Payment plan ID',
    example: 'plan_12345'
  })
  async getPaymentHistory(
    @Param('planId') planId: string
  ): Promise<any[]> {
    const installments = await this.paymentPlansService.getInstallments(planId);
    
    return installments
      .filter(i => i.status === 'paid')
      .map(i => ({
        installmentId: i.id,
        sequenceNumber: i.sequenceNumber,
        amount: i.amount,
        paidDate: i.paidDate,
        paymentMethod: i.paymentMethod,
        transactionId: i.transactionId,
        lateFeeAmount: i.lateFeeAmount,
        notes: i.notes
      }))
      .sort((a, b) => new Date(a.paidDate).getTime() - new Date(b.paidDate).getTime());
  }

  @Get('overdue/list')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get overdue installments',
    description: 'Retrieve list of overdue installments across all payment plans'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Overdue installments retrieved successfully'
  })
  @ApiQuery({ 
    name: 'daysOverdue', 
    required: false,
    description: 'Minimum days overdue',
    example: 7
  })
  async getOverdueInstallments(
    @Query('daysOverdue') daysOverdue?: number
  ): Promise<any[]> {
    // Mock implementation
    const today = new Date();
    const minimumDays = daysOverdue || 1;
    
    return [
      {
        installmentId: 'inst_002',
        paymentPlanId: 'plan_001',
        studentId: 'stu_001',
        studentName: 'John Doe',
        amount: 3000,
        lateFeeAmount: 25,
        dueDate: new Date('2025-01-10'),
        daysOverdue: Math.ceil((today.getTime() - new Date('2025-01-10').getTime()) / (1000 * 60 * 60 * 24)),
        planTitle: 'Spring 2025 Tuition Payment Plan'
      }
    ].filter(item => item.daysOverdue >= minimumDays);
  }
}