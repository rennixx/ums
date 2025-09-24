import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Param, 
  Body, 
  Query, 
  HttpStatus,
  UseGuards,
  ParseUUIDPipe
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { BillingService } from '../services/billing.service';
import { 
  CreateBillingCycleDto,
  UpdateBillingCycleDto,
  CreateBillTemplateDto,
  UpdateBillTemplateDto,
  GenerateBillsDto,
  SendBillDto,
  ProcessPaymentDto,
  BulkBillOperationDto,
  BillFilterDto,
  BillingCycleFilterDto,
  BillTemplateFilterDto,
  BillingCycleResponseDto,
  BillTemplateResponseDto,
  BillResponseDto,
  BillingRunResponseDto,
  BulkOperationResultDto,
  LateFeeApplicationResultDto,
  BillAnalyticsResponseDto,
  PaginatedBillsResponseDto,
  PaginatedBillingCyclesResponseDto,
  PaginatedBillTemplatesResponseDto
} from '../dto/billing.dto';

@ApiTags('Billing Management')
@ApiBearerAuth()
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  // Billing Cycle Management
  @Post('cycles')
  @ApiOperation({ 
    summary: 'Create billing cycle',
    description: 'Create a new billing cycle configuration for automated bill generation'
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Billing cycle created successfully',
    type: BillingCycleResponseDto
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid billing cycle data' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Billing cycle with same name already exists' })
  async createBillingCycle(@Body() createBillingCycleDto: CreateBillingCycleDto): Promise<BillingCycleResponseDto> {
    return await this.billingService.createBillingCycle(createBillingCycleDto) as any;
  }

  @Get('cycles')
  @ApiOperation({ 
    summary: 'Get billing cycles',
    description: 'Retrieve all billing cycles with optional filtering and pagination'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Billing cycles retrieved successfully',
    type: PaginatedBillingCyclesResponseDto
  })
  @ApiQuery({ name: 'search', required: false, description: 'Search term for cycle name' })
  @ApiQuery({ name: 'frequency', required: false, description: 'Filter by billing frequency' })
  @ApiQuery({ name: 'isActive', required: false, description: 'Filter by active status' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number for pagination' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of items per page' })
  async getBillingCycles(@Query() filters: BillingCycleFilterDto): Promise<PaginatedBillingCyclesResponseDto> {
    // Mock implementation
    return {
      data: [
        {
          id: 'cycle_1',
          name: 'Fall Semester 2025',
          description: 'Billing cycle for Fall 2025 semester',
          frequency: 'SEMESTER' as any,
          billGenerationDay: 1,
          dueDate: '+30 days',
          dueDateDays: 30,
          isActive: true,
          applicableTo: {
            feeTypes: ['TUITION', 'HOUSING'],
            programs: ['BS_CS', 'MS_EE'],
            studentStatuses: ['FULL_TIME']
          },
          autoGenerate: true,
          reminderSchedule: [
            {
              daysBeforeDue: 7,
              reminderType: 'EMAIL' as any,
              template: 'reminder_7_days',
              isEnabled: true
            }
          ],
          lateFeeConfig: {
            isEnabled: true,
            gracePeriodDays: 7,
            feeType: 'FIXED' as any,
            feeAmount: 50
          },
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      page: filters.page || 1,
      limit: filters.limit || 20,
      total: 1,
      pages: 1
    };
  }

  @Get('cycles/:id')
  @ApiOperation({ 
    summary: 'Get billing cycle by ID',
    description: 'Retrieve a specific billing cycle by its ID'
  })
  @ApiParam({ name: 'id', description: 'Billing cycle ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Billing cycle retrieved successfully',
    type: BillingCycleResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Billing cycle not found' })
  async getBillingCycle(@Param('id') id: string): Promise<BillingCycleResponseDto> {
    return {
      id: 'cycle_1',
      name: 'Fall Semester 2025',
      description: 'Billing cycle for Fall 2025 semester',
      frequency: 'SEMESTER' as any,
      billGenerationDay: 1,
      dueDate: '+30 days',
      dueDateDays: 30,
      isActive: true,
      applicableTo: {
        feeTypes: ['TUITION', 'HOUSING'],
        programs: ['BS_CS', 'MS_EE'],
        studentStatuses: ['FULL_TIME']
      },
      autoGenerate: true,
      reminderSchedule: [
        {
          daysBeforeDue: 7,
          reminderType: 'EMAIL' as any,
          template: 'reminder_7_days',
          isEnabled: true
        }
      ],
      lateFeeConfig: {
        isEnabled: true,
        gracePeriodDays: 7,
        feeType: 'FIXED' as any,
        feeAmount: 50
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  @Put('cycles/:id')
  @ApiOperation({ 
    summary: 'Update billing cycle',
    description: 'Update an existing billing cycle configuration'
  })
  @ApiParam({ name: 'id', description: 'Billing cycle ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Billing cycle updated successfully',
    type: BillingCycleResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Billing cycle not found' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid update data' })
  async updateBillingCycle(
    @Param('id') id: string,
    @Body() updateBillingCycleDto: UpdateBillingCycleDto
  ): Promise<BillingCycleResponseDto> {
    return await this.getBillingCycle(id);
  }

  @Delete('cycles/:id')
  @ApiOperation({ 
    summary: 'Delete billing cycle',
    description: 'Delete a billing cycle configuration'
  })
  @ApiParam({ name: 'id', description: 'Billing cycle ID' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Billing cycle deleted successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Billing cycle not found' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Cannot delete billing cycle with active bills' })
  async deleteBillingCycle(@Param('id') id: string): Promise<void> {
    // Implementation would delete the billing cycle
  }

  // Bill Template Management
  @Post('templates')
  @ApiOperation({ 
    summary: 'Create bill template',
    description: 'Create a new bill template for formatting generated bills'
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Bill template created successfully',
    type: BillTemplateResponseDto
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid template data' })
  async createBillTemplate(@Body() createBillTemplateDto: CreateBillTemplateDto): Promise<BillTemplateResponseDto> {
    return {
      id: 'template_123',
      name: createBillTemplateDto.name,
      description: createBillTemplateDto.description,
      templateType: createBillTemplateDto.templateType,
      headerText: createBillTemplateDto.headerText,
      footerText: createBillTemplateDto.footerText,
      paymentInstructions: createBillTemplateDto.paymentInstructions,
      includeBreakdown: createBillTemplateDto.includeBreakdown,
      includeDiscounts: createBillTemplateDto.includeDiscounts,
      includePaymentPlan: createBillTemplateDto.includePaymentPlan,
      customFields: createBillTemplateDto.customFields || [],
      styling: createBillTemplateDto.styling,
      isActive: createBillTemplateDto.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  @Get('templates')
  @ApiOperation({ 
    summary: 'Get bill templates',
    description: 'Retrieve all bill templates with optional filtering and pagination'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Bill templates retrieved successfully',
    type: PaginatedBillTemplatesResponseDto
  })
  async getBillTemplates(@Query() filters: BillTemplateFilterDto): Promise<PaginatedBillTemplatesResponseDto> {
    return {
      data: [
        {
          id: 'template_1',
          name: 'Standard Tuition Bill',
          description: 'Standard template for tuition billing',
          templateType: 'TUITION' as any,
          headerText: 'University Billing Statement',
          footerText: 'Thank you for your payment',
          paymentInstructions: 'Payment is due within 30 days',
          includeBreakdown: true,
          includeDiscounts: true,
          includePaymentPlan: true,
          customFields: [],
          styling: {
            primaryColor: '#003366',
            secondaryColor: '#0066CC',
            fontFamily: 'Arial',
            fontSize: 12,
            includeUniversityHeader: true
          },
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      page: filters.page || 1,
      limit: filters.limit || 20,
      total: 1,
      pages: 1
    };
  }

  @Get('templates/:id')
  @ApiOperation({ 
    summary: 'Get bill template by ID',
    description: 'Retrieve a specific bill template by its ID'
  })
  @ApiParam({ name: 'id', description: 'Bill template ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Bill template retrieved successfully',
    type: BillTemplateResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill template not found' })
  async getBillTemplate(@Param('id') id: string): Promise<BillTemplateResponseDto> {
    return {
      id: 'template_1',
      name: 'Standard Tuition Bill',
      description: 'Standard template for tuition billing',
      templateType: 'TUITION' as any,
      headerText: 'University Billing Statement',
      footerText: 'Thank you for your payment',
      paymentInstructions: 'Payment is due within 30 days',
      includeBreakdown: true,
      includeDiscounts: true,
      includePaymentPlan: true,
      customFields: [],
      styling: {
        primaryColor: '#003366',
        secondaryColor: '#0066CC',
        fontFamily: 'Arial',
        fontSize: 12,
        includeUniversityHeader: true
      },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  @Put('templates/:id')
  @ApiOperation({ 
    summary: 'Update bill template',
    description: 'Update an existing bill template'
  })
  @ApiParam({ name: 'id', description: 'Bill template ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Bill template updated successfully',
    type: BillTemplateResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill template not found' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid update data' })
  async updateBillTemplate(
    @Param('id') id: string,
    @Body() updateBillTemplateDto: UpdateBillTemplateDto
  ): Promise<BillTemplateResponseDto> {
    return await this.getBillTemplate(id);
  }

  @Delete('templates/:id')
  @ApiOperation({ 
    summary: 'Delete bill template',
    description: 'Delete a bill template'
  })
  @ApiParam({ name: 'id', description: 'Bill template ID' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Bill template deleted successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill template not found' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Cannot delete template in use' })
  async deleteBillTemplate(@Param('id') id: string): Promise<void> {
    // Implementation would delete the bill template
  }

  // Bill Generation and Management
  @Post('generate')
  @ApiOperation({ 
    summary: 'Generate bills',
    description: 'Generate bills for students based on billing cycle and criteria'
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Bill generation started successfully',
    type: BillingRunResponseDto
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid generation parameters' })
  async generateBills(@Body() generateBillsDto: GenerateBillsDto): Promise<BillingRunResponseDto> {
    const billingRun = await this.billingService.generateBills(
      generateBillsDto.billingCycleId,
      generateBillsDto.termId,
      generateBillsDto.criteria,
      generateBillsDto.options
    );

    return {
      id: billingRun.id,
      name: billingRun.name,
      description: billingRun.description,
      runDate: billingRun.runDate,
      billingCycleId: billingRun.billingCycleId,
      termId: billingRun.termId,
      criteria: generateBillsDto.criteria,
      summary: {
        totalStudents: billingRun.summary.totalStudents,
        billsGenerated: billingRun.summary.billsGenerated,
        totalAmount: billingRun.summary.totalAmount,
        errors: billingRun.summary.errors,
        processing: billingRun.summary.processing,
        completed: billingRun.summary.completed
      },
      status: billingRun.status as any,
      errors: billingRun.errors,
      createdBy: billingRun.createdBy,
      createdAt: billingRun.createdAt,
      completedAt: billingRun.completedAt
    };
  }

  @Get('bills')
  @ApiOperation({ 
    summary: 'Get bills',
    description: 'Retrieve bills with optional filtering and pagination'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Bills retrieved successfully',
    type: PaginatedBillsResponseDto
  })
  async getBills(@Query() filters: BillFilterDto): Promise<PaginatedBillsResponseDto> {
    return {
      data: [
        {
          id: 'bill_123',
          billNumber: 'BILL-202501-1234567890',
          studentId: 'student_123',
          termId: 'FALL_2025',
          billingCycleId: 'cycle_123',
          templateId: 'template_123',
          billDate: new Date(),
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          totalAmount: 15000,
          paidAmount: 5000,
          balanceAmount: 10000,
          status: 'PARTIALLY_PAID' as any,
          lineItems: [
            {
              id: 'line_1',
              feeStructureId: 'fee_123',
              description: 'Tuition - Fall 2025',
              quantity: 15,
              unitPrice: 850,
              totalPrice: 12750,
              category: 'TUITION',
              isRefundable: true,
              metadata: {}
            }
          ],
          discounts: [
            {
              id: 'discount_1',
              name: 'Academic Excellence Scholarship',
              type: 'PERCENTAGE',
              value: 10,
              discountAmount: 1275,
              appliedTo: ['line_1'],
              conditions: {}
            }
          ],
          paymentPlan: {
            planId: 'plan_123',
            planName: 'Standard Payment Plan',
            installments: [
              {
                sequence: 1,
                amount: 7500,
                dueDate: new Date('2025-02-15'),
                isPaid: true,
                paidDate: new Date('2025-02-10'),
                paidAmount: 7500
              },
              {
                sequence: 2,
                amount: 7500,
                dueDate: new Date('2025-03-15'),
                isPaid: false
              }
            ]
          },
          lateFees: [],
          notes: 'Generated automatically',
          metadata: {},
          sentAt: new Date(),
          viewedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ],
      page: filters.page || 1,
      limit: filters.limit || 20,
      total: 1,
      pages: 1
    };
  }

  @Get('bills/:id')
  @ApiOperation({ 
    summary: 'Get bill by ID',
    description: 'Retrieve a specific bill by its ID'
  })
  @ApiParam({ name: 'id', description: 'Bill ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Bill retrieved successfully',
    type: BillResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill not found' })
  async getBill(@Param('id') id: string): Promise<BillResponseDto> {
    return {
      id: 'bill_123',
      billNumber: 'BILL-202501-1234567890',
      studentId: 'student_123',
      termId: 'FALL_2025',
      billingCycleId: 'cycle_123',
      templateId: 'template_123',
      billDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      totalAmount: 15000,
      paidAmount: 0,
      balanceAmount: 15000,
      status: 'SENT' as any,
      lineItems: [],
      discounts: [],
      lateFees: [],
      metadata: {},
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  @Post('bills/:id/send')
  @ApiOperation({ 
    summary: 'Send bill',
    description: 'Send a bill to the student via email, portal, or both'
  })
  @ApiParam({ name: 'id', description: 'Bill ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Bill sent successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill not found' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Bill already sent' })
  async sendBill(
    @Param('id') id: string,
    @Body() sendBillDto: SendBillDto
  ): Promise<{ message: string }> {
    await this.billingService.sendBill(id, sendBillDto.method);
    return { message: 'Bill sent successfully' };
  }

  @Post('bills/:id/payment')
  @ApiOperation({ 
    summary: 'Process payment',
    description: 'Process a payment against a bill'
  })
  @ApiParam({ name: 'id', description: 'Bill ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Payment processed successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill not found' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid payment data' })
  async processPayment(
    @Param('id') id: string,
    @Body() processPaymentDto: ProcessPaymentDto
  ): Promise<{ message: string }> {
    await this.billingService.processPayment(
      id,
      processPaymentDto.paymentAmount,
      processPaymentDto.paymentMethod,
      processPaymentDto.paymentReference
    );
    return { message: 'Payment processed successfully' };
  }

  @Delete('bills/:id')
  @ApiOperation({ 
    summary: 'Cancel bill',
    description: 'Cancel a bill (only for bills that haven\'t been paid)'
  })
  @ApiParam({ name: 'id', description: 'Bill ID' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Bill cancelled successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill not found' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Cannot cancel paid bill' })
  async cancelBill(@Param('id') id: string): Promise<void> {
    // Implementation would cancel the bill
  }

  // Late Fees Management
  @Post('late-fees/apply')
  @ApiOperation({ 
    summary: 'Apply late fees',
    description: 'Apply late fees to overdue bills based on billing cycle configurations'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Late fees applied successfully',
    type: LateFeeApplicationResultDto
  })
  async applyLateFees(): Promise<LateFeeApplicationResultDto> {
    return await this.billingService.applyLateFees();
  }

  @Put('bills/:billId/late-fees/:lateFeeId/waive')
  @ApiOperation({ 
    summary: 'Waive late fee',
    description: 'Waive a specific late fee for a bill'
  })
  @ApiParam({ name: 'billId', description: 'Bill ID' })
  @ApiParam({ name: 'lateFeeId', description: 'Late fee ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Late fee waived successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill or late fee not found' })
  async waiveLateFee(
    @Param('billId') billId: string,
    @Param('lateFeeId') lateFeeId: string,
    @Body() waiveData: { reason: string }
  ): Promise<{ message: string }> {
    return { message: 'Late fee waived successfully' };
  }

  // Bulk Operations
  @Post('bulk-operations')
  @ApiOperation({ 
    summary: 'Perform bulk operation',
    description: 'Perform bulk operations on bills (generate, send, cancel, etc.)'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Bulk operation completed',
    type: BulkOperationResultDto
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid operation data' })
  async performBulkOperation(@Body() bulkOperationDto: BulkBillOperationDto): Promise<BulkOperationResultDto> {
    return await this.billingService.performBulkOperation(bulkOperationDto as any);
  }

  // Analytics and Reporting
  @Get('analytics')
  @ApiOperation({ 
    summary: 'Get billing analytics',
    description: 'Get comprehensive billing analytics and insights'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Analytics retrieved successfully',
    type: BillAnalyticsResponseDto
  })
  @ApiQuery({ name: 'startDate', required: false, description: 'Start date for analytics period' })
  @ApiQuery({ name: 'endDate', required: false, description: 'End date for analytics period' })
  @ApiQuery({ name: 'termId', required: false, description: 'Filter by specific term' })
  async getBillingAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('termId') termId?: string
  ): Promise<BillAnalyticsResponseDto> {
    const filters = {
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      termId
    };

    return await this.billingService.getBillingAnalytics(filters);
  }

  @Get('runs/:id')
  @ApiOperation({ 
    summary: 'Get billing run details',
    description: 'Get details of a specific billing run'
  })
  @ApiParam({ name: 'id', description: 'Billing run ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Billing run details retrieved successfully',
    type: BillingRunResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Billing run not found' })
  async getBillingRun(@Param('id') id: string): Promise<BillingRunResponseDto> {
    return {
      id: 'run_123',
      name: 'Fall 2025 Billing Run',
      description: 'Automated billing for Fall 2025 semester',
      runDate: new Date(),
      billingCycleId: 'cycle_123',
      termId: 'FALL_2025',
      criteria: {
        programs: ['BS_CS', 'MS_EE'],
        enrollmentStatus: ['FULL_TIME']
      },
      summary: {
        totalStudents: 2500,
        billsGenerated: 2450,
        totalAmount: 36750000,
        errors: 50,
        processing: 0,
        completed: 2450
      },
      status: 'COMPLETED' as any,
      errors: [],
      createdBy: 'admin_123',
      createdAt: new Date(),
      completedAt: new Date()
    };
  }

  @Post('export')
  @ApiOperation({ 
    summary: 'Export billing data',
    description: 'Export billing data in various formats (CSV, Excel, PDF)'
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Export generated successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid export parameters' })
  async exportBillingData(
    @Body() exportData: {
      format: 'CSV' | 'EXCEL' | 'PDF';
      filters: BillFilterDto;
      includeDetails: boolean;
    }
  ): Promise<{ downloadUrl: string; expiresAt: Date }> {
    return {
      downloadUrl: 'https://example.com/exports/billing-data-123.csv',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours from now
    };
  }

  // Student-specific endpoints
  @Get('students/:studentId/bills')
  @ApiOperation({ 
    summary: 'Get student bills',
    description: 'Get all bills for a specific student'
  })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Student bills retrieved successfully',
    type: PaginatedBillsResponseDto
  })
  async getStudentBills(
    @Param('studentId') studentId: string,
    @Query() filters: BillFilterDto
  ): Promise<PaginatedBillsResponseDto> {
    const billsFilters = { ...filters, studentId };
    return await this.getBills(billsFilters);
  }

  @Get('students/:studentId/bills/:billId/pdf')
  @ApiOperation({ 
    summary: 'Get bill PDF',
    description: 'Generate and download PDF version of a bill'
  })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiParam({ name: 'billId', description: 'Bill ID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'PDF generated successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Bill not found' })
  async getBillPdf(
    @Param('studentId') studentId: string,
    @Param('billId') billId: string
  ): Promise<Buffer> {
    // Implementation would generate and return PDF
    return Buffer.from('Mock PDF content');
  }

  // Validation and Testing endpoints
  @Post('validate-cycle')
  @ApiOperation({ 
    summary: 'Validate billing cycle',
    description: 'Validate billing cycle configuration without creating it'
  })
  @ApiResponse({ status: HttpStatus.OK, description: 'Billing cycle configuration is valid' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid billing cycle configuration' })
  async validateBillingCycle(@Body() cycleData: CreateBillingCycleDto): Promise<{ valid: boolean; errors?: string[] }> {
    try {
      // Validation logic would go here
      return { valid: true };
    } catch (error) {
      return { valid: false, errors: [error.message] };
    }
  }

  @Post('test-generation')
  @ApiOperation({ 
    summary: 'Test bill generation',
    description: 'Test bill generation with specific parameters (dry run)'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Test generation completed',
    type: BillingRunResponseDto
  })
  async testBillGeneration(@Body() testData: GenerateBillsDto): Promise<BillingRunResponseDto> {
    const testOptions = { ...testData.options, dryRun: true };
    return await this.generateBills({ ...testData, options: testOptions });
  }
}