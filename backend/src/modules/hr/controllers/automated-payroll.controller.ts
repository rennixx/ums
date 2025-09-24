import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  ValidationPipe,
  BadRequestException,
  NotFoundException,
  ForbiddenException
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiBearerAuth
} from '@nestjs/swagger';

import { AutomatedPayrollService } from '../services/automated-payroll.service';
import {
  CreatePayrollRunDto,
  CreatePaycheckDto,
  UpdatePayrollRunDto,
  ApprovePayrollRunDto,
  PayrollSearchDto,
  PayrollReportRequestDto,
  OvertimeCalculationDto,
  PayrollCalendarDto,
  PayrollRunResponseDto,
  PaycheckResponseDto,
  PayrollSearchResponseDto,
  PayrollReportResponseDto,
  TaxCalculationResponseDto,
  OvertimeCalculationResponseDto
} from '../dto/automated-payroll.dto';

// Mock interfaces for auth
interface User {
  id: string;
  email: string;
  roles: string[];
  permissions: string[];
}

// Mock decorators - replace with actual auth implementation
const JwtAuthGuard = class {};
const RoleGuard = (...roles: string[]): any => (target: any, propertyName: string, descriptor: PropertyDescriptor) => descriptor;
const CurrentUser = (): any => (target: any, propertyName: string, parameterIndex: number) => {};
const Permissions = (...permissions: string[]): any => (target: any, propertyName: string, descriptor: PropertyDescriptor) => descriptor;

@ApiTags('Automated Payroll Processing')
@ApiBearerAuth()
@Controller('hr/payroll')
@UseGuards(JwtAuthGuard)
export class AutomatedPayrollController {
  constructor(
    private readonly automatedPayrollService: AutomatedPayrollService
  ) {}

  @Post('runs')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create new payroll run',
    description: 'Create a new payroll run for a specific pay period with automatic paycheck calculation'
  })
  @ApiBody({ type: CreatePayrollRunDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Payroll run created successfully',
    type: PayrollRunResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid payroll run data provided'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions to create payroll run'
  })
  @RoleGuard('hr_admin', 'payroll_manager')
  @Permissions('payroll:create')
  async createPayrollRun(
    @Body(ValidationPipe) createPayrollRunDto: CreatePayrollRunDto,
    @CurrentUser() user: User
  ): Promise<PayrollRunResponseDto> {
    try {
      const payrollRun = await this.automatedPayrollService.createPayrollRun({
        payPeriodStart: new Date(createPayrollRunDto.payPeriodStart),
        payPeriodEnd: new Date(createPayrollRunDto.payPeriodEnd),
        payDate: new Date(createPayrollRunDto.payDate),
        payPeriodType: createPayrollRunDto.payPeriodType,
        employeeIds: createPayrollRunDto.employeeIds,
        createdBy: user.id
      });

      return this.mapToPayrollRunResponse(payrollRun);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to create payroll run: ${error.message}`);
    }
  }

  @Get('runs')
  @ApiOperation({
    summary: 'Search payroll runs',
    description: 'Search and filter payroll runs with pagination support'
  })
  @ApiQuery({ type: PayrollSearchDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payroll run search results',
    type: PayrollSearchResponseDto
  })
  @Permissions('payroll:read')
  async searchPayrollRuns(
    @Query(new ValidationPipe({ transform: true, whitelist: true })) searchDto: PayrollSearchDto,
    @CurrentUser() user: User
  ): Promise<PayrollSearchResponseDto> {
    try {
      // Mock search implementation
      const payrollRuns = []; // Would call service method
      const total = 0;

      return {
        payrollRuns: payrollRuns.map(run => this.mapToPayrollRunResponse(run)),
        total,
        summary: {
          totalFound: total,
          page: Math.floor((searchDto.offset || 0) / (searchDto.limit || 50)) + 1,
          totalPages: Math.ceil(total / (searchDto.limit || 50))
        }
      };
    } catch (error) {
      throw new BadRequestException(`Payroll run search failed: ${error.message}`);
    }
  }

  @Get('runs/:id')
  @ApiOperation({
    summary: 'Get payroll run by ID',
    description: 'Retrieve detailed payroll run information including all paychecks'
  })
  @ApiParam({ name: 'id', description: 'Payroll run ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payroll run information retrieved',
    type: PayrollRunResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payroll run not found'
  })
  @Permissions('payroll:read')
  async getPayrollRun(
    @Param('id', ParseUUIDPipe) payrollRunId: string,
    @CurrentUser() user: User
  ): Promise<PayrollRunResponseDto> {
    try {
      const payrollRun = await this.automatedPayrollService.getPayrollRun(payrollRunId);
      return this.mapToPayrollRunResponse(payrollRun);
    } catch (error) {
      throw new NotFoundException(`Payroll run not found: ${payrollRunId}`);
    }
  }

  @Put('runs/:id')
  @ApiOperation({
    summary: 'Update payroll run',
    description: 'Update payroll run information (limited fields allowed)'
  })
  @ApiParam({ name: 'id', description: 'Payroll run ID', type: 'string' })
  @ApiBody({ type: UpdatePayrollRunDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payroll run updated successfully',
    type: PayrollRunResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payroll run not found'
  })
  @RoleGuard('hr_admin', 'payroll_manager')
  @Permissions('payroll:update')
  async updatePayrollRun(
    @Param('id', ParseUUIDPipe) payrollRunId: string,
    @Body(ValidationPipe) updatePayrollRunDto: UpdatePayrollRunDto,
    @CurrentUser() user: User
  ): Promise<PayrollRunResponseDto> {
    try {
      // Implementation would update the payroll run
      const payrollRun = await this.automatedPayrollService.getPayrollRun(payrollRunId);
      
      // Update allowed fields
      if (updatePayrollRunDto.status) {
        payrollRun.status = updatePayrollRunDto.status;
      }
      if (updatePayrollRunDto.notes !== undefined) {
        payrollRun.notes = updatePayrollRunDto.notes;
      }

      return this.mapToPayrollRunResponse(payrollRun);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update payroll run: ${error.message}`);
    }
  }

  @Post('runs/:id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Approve payroll run',
    description: 'Approve a payroll run for processing'
  })
  @ApiParam({ name: 'id', description: 'Payroll run ID', type: 'string' })
  @ApiBody({ type: ApprovePayrollRunDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payroll run approved successfully',
    type: PayrollRunResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payroll run not found'
  })
  @RoleGuard('hr_admin', 'payroll_manager', 'finance_director')
  @Permissions('payroll:approve')
  async approvePayrollRun(
    @Param('id', ParseUUIDPipe) payrollRunId: string,
    @Body(ValidationPipe) approveDto: ApprovePayrollRunDto,
    @CurrentUser() user: User
  ): Promise<PayrollRunResponseDto> {
    try {
      const payrollRun = await this.automatedPayrollService.approvePayrollRun(payrollRunId, user.id);
      return this.mapToPayrollRunResponse(payrollRun);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to approve payroll run: ${error.message}`);
    }
  }

  @Post('runs/:id/process')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Process payroll run',
    description: 'Process an approved payroll run (generate direct deposits, paystubs, tax deposits)'
  })
  @ApiParam({ name: 'id', description: 'Payroll run ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payroll run processed successfully',
    type: PayrollRunResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Payroll run not found'
  })
  @RoleGuard('hr_admin', 'payroll_manager')
  @Permissions('payroll:process')
  async processPayrollRun(
    @Param('id', ParseUUIDPipe) payrollRunId: string,
    @CurrentUser() user: User
  ): Promise<PayrollRunResponseDto> {
    try {
      const payrollRun = await this.automatedPayrollService.processPayrollRun(payrollRunId, user.id);
      return this.mapToPayrollRunResponse(payrollRun);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to process payroll run: ${error.message}`);
    }
  }

  @Get('runs/:id/paychecks')
  @ApiOperation({
    summary: 'Get payroll run paychecks',
    description: 'Get all paychecks for a specific payroll run'
  })
  @ApiParam({ name: 'id', description: 'Payroll run ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payroll run paychecks retrieved',
    type: [PaycheckResponseDto]
  })
  @Permissions('payroll:read')
  async getPayrollRunPaychecks(
    @Param('id', ParseUUIDPipe) payrollRunId: string,
    @CurrentUser() user: User
  ): Promise<PaycheckResponseDto[]> {
    try {
      const payrollRun = await this.automatedPayrollService.getPayrollRun(payrollRunId);
      return payrollRun.paychecks.map(paycheck => this.mapToPaycheckResponse(paycheck));
    } catch (error) {
      throw new NotFoundException(`Payroll run not found: ${payrollRunId}`);
    }
  }

  @Post('paychecks/calculate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Calculate paycheck preview',
    description: 'Calculate paycheck for an employee without creating a payroll run'
  })
  @ApiBody({ type: CreatePaycheckDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paycheck calculated successfully',
    type: PaycheckResponseDto
  })
  @RoleGuard('hr_admin', 'payroll_manager')
  @Permissions('payroll:calculate')
  async calculatePaycheck(
    @Body(ValidationPipe) createPaycheckDto: CreatePaycheckDto,
    @CurrentUser() user: User
  ): Promise<PaycheckResponseDto> {
    try {
      const paycheck = await this.automatedPayrollService.calculatePaycheck(
        createPaycheckDto.employeeId,
        new Date(createPaycheckDto.payPeriodStart),
        new Date(createPaycheckDto.payPeriodEnd)
      );

      return this.mapToPaycheckResponse(paycheck);
    } catch (error) {
      throw new BadRequestException(`Failed to calculate paycheck: ${error.message}`);
    }
  }

  @Get('employees/:employeeId/paychecks')
  @ApiOperation({
    summary: 'Get employee paychecks',
    description: 'Get all paychecks for a specific employee'
  })
  @ApiParam({ name: 'employeeId', description: 'Employee ID', type: 'string' })
  @ApiQuery({ name: 'year', description: 'Filter by year', required: false })
  @ApiQuery({ name: 'limit', description: 'Results limit', required: false })
  @ApiQuery({ name: 'offset', description: 'Results offset', required: false })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee paychecks retrieved',
    type: [PaycheckResponseDto]
  })
  @Permissions('payroll:read', 'employee:own_payroll')
  async getEmployeePaychecks(
    @Param('employeeId') employeeId: string,
    @Query('year') year?: number,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @CurrentUser() user?: User
  ): Promise<PaycheckResponseDto[]> {
    try {
      // Check if user can access this employee's payroll data
      await this.checkPayrollAccessPermission(user, employeeId);

      // Mock implementation - would call service method
      const paychecks = []; // Would get from service

      return paychecks.map(paycheck => this.mapToPaycheckResponse(paycheck));
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException(`Failed to get employee paychecks: ${error.message}`);
    }
  }

  @Get('paychecks/:id')
  @ApiOperation({
    summary: 'Get paycheck by ID',
    description: 'Retrieve detailed paycheck information'
  })
  @ApiParam({ name: 'id', description: 'Paycheck ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paycheck information retrieved',
    type: PaycheckResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Paycheck not found'
  })
  @Permissions('payroll:read', 'employee:own_payroll')
  async getPaycheck(
    @Param('id', ParseUUIDPipe) paycheckId: string,
    @CurrentUser() user: User
  ): Promise<PaycheckResponseDto> {
    try {
      // Mock implementation - would get paycheck from service
      const paycheck = {}; // Would call service method
      
      // Check permissions
      await this.checkPayrollAccessPermission(user, (paycheck as any).employeeId);

      return this.mapToPaycheckResponse(paycheck as any);
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new NotFoundException(`Paycheck not found: ${paycheckId}`);
    }
  }

  @Get('paychecks/:id/paystub')
  @ApiOperation({
    summary: 'Get paycheck paystub',
    description: 'Generate and retrieve paycheck paystub PDF'
  })
  @ApiParam({ name: 'id', description: 'Paycheck ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Paystub generated successfully',
    content: {
      'application/pdf': {
        schema: {
          type: 'string',
          format: 'binary'
        }
      }
    }
  })
  @Permissions('payroll:read', 'employee:own_payroll')
  async getPaystub(
    @Param('id', ParseUUIDPipe) paycheckId: string,
    @CurrentUser() user: User
  ) {
    try {
      // Mock implementation - would generate PDF paystub
      const paystubBuffer = Buffer.from('PDF content'); // Would generate actual PDF
      
      return {
        buffer: paystubBuffer,
        filename: `paystub_${paycheckId}.pdf`,
        contentType: 'application/pdf'
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate paystub: ${error.message}`);
    }
  }

  @Post('tax-calculations/federal')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Calculate federal taxes',
    description: 'Calculate federal income tax, Social Security, and Medicare taxes'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        grossPay: { type: 'number', minimum: 0 },
        payPeriods: { type: 'number', minimum: 1 },
        filingStatus: { type: 'string', enum: ['single', 'married', 'head_of_household'] },
        allowances: { type: 'number', minimum: 0 },
        ytdGrossPay: { type: 'number', minimum: 0 }
      }
    }
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Federal taxes calculated successfully',
    type: TaxCalculationResponseDto
  })
  @RoleGuard('hr_admin', 'payroll_manager')
  @Permissions('payroll:calculate')
  async calculateFederalTaxes(
    @Body() taxData: {
      grossPay: number;
      payPeriods: number;
      filingStatus: string;
      allowances: number;
      ytdGrossPay: number;
    },
    @CurrentUser() user: User
  ): Promise<TaxCalculationResponseDto> {
    try {
      const federalIncomeTax = await this.automatedPayrollService.calculateFederalIncomeTax(
        taxData.grossPay,
        taxData.payPeriods,
        taxData.filingStatus,
        taxData.allowances
      );

      const ficaTaxes = await this.automatedPayrollService.calculateFICATaxes(
        taxData.grossPay,
        taxData.ytdGrossPay
      );

      return {
        federalIncomeTax,
        stateIncomeTax: 0,
        socialSecurityTax: ficaTaxes.socialSecurity,
        medicareTax: ficaTaxes.medicare,
        additionalMedicareTax: ficaTaxes.additionalMedicare,
        totalTax: federalIncomeTax + ficaTaxes.socialSecurity + ficaTaxes.medicare + ficaTaxes.additionalMedicare,
        breakdown: []
      };
    } catch (error) {
      throw new BadRequestException(`Failed to calculate federal taxes: ${error.message}`);
    }
  }

  @Post('overtime-calculations')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Calculate overtime pay',
    description: 'Calculate overtime and double-time pay based on hours worked'
  })
  @ApiBody({ type: OvertimeCalculationDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Overtime pay calculated successfully',
    type: OvertimeCalculationResponseDto
  })
  @RoleGuard('hr_admin', 'payroll_manager')
  @Permissions('payroll:calculate')
  async calculateOvertimePay(
    @Body(ValidationPipe) overtimeDto: OvertimeCalculationDto,
    @CurrentUser() user: User
  ): Promise<OvertimeCalculationResponseDto> {
    try {
      const { overtimeHours, doubleTimeHours } = await this.automatedPayrollService.calculateOvertimeHours(
        'employee_id', // Would be passed in request
        overtimeDto.regularHours,
        overtimeDto.totalHours
      );

      const overtimeMultiplier = overtimeDto.overtimeMultiplier || 1.5;
      const doubleTimeMultiplier = overtimeDto.doubleTimeMultiplier || 2.0;

      const regularPay = overtimeDto.regularHours * overtimeDto.regularRate;
      const overtimePay = overtimeHours * overtimeDto.regularRate * overtimeMultiplier;
      const doubleTimePay = doubleTimeHours * overtimeDto.regularRate * doubleTimeMultiplier;
      const totalPay = regularPay + overtimePay + doubleTimePay;

      return {
        regularHours: overtimeDto.regularHours,
        overtimeHours,
        doubleTimeHours,
        regularPay,
        overtimePay,
        doubleTimePay,
        totalPay
      };
    } catch (error) {
      throw new BadRequestException(`Failed to calculate overtime pay: ${error.message}`);
    }
  }

  @Post('reports/generate')
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Generate payroll report',
    description: 'Generate various types of payroll reports'
  })
  @ApiBody({ type: PayrollReportRequestDto })
  @ApiResponse({
    status: HttpStatus.ACCEPTED,
    description: 'Report generation started',
    type: PayrollReportResponseDto
  })
  @RoleGuard('hr_admin', 'payroll_manager', 'finance_director')
  @Permissions('payroll:report')
  async generatePayrollReport(
    @Body(ValidationPipe) reportRequestDto: PayrollReportRequestDto,
    @CurrentUser() user: User
  ): Promise<PayrollReportResponseDto> {
    try {
      const period = reportRequestDto.periodStart && reportRequestDto.periodEnd ? {
        start: new Date(reportRequestDto.periodStart),
        end: new Date(reportRequestDto.periodEnd)
      } : undefined;

      const report = await this.automatedPayrollService.generatePayrollReport(
        reportRequestDto.type,
        reportRequestDto.payrollRunId,
        period
      );

      return {
        id: report.id,
        type: report.type,
        payrollRunId: report.payrollRunId,
        period: report.period,
        generatedAt: report.generatedAt,
        generatedBy: report.generatedBy,
        filePath: report.filePath,
        data: report.data
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate payroll report: ${error.message}`);
    }
  }

  @Get('reports/:id')
  @ApiOperation({
    summary: 'Get payroll report',
    description: 'Retrieve a generated payroll report'
  })
  @ApiParam({ name: 'id', description: 'Report ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Payroll report retrieved',
    type: PayrollReportResponseDto
  })
  @Permissions('payroll:report')
  async getPayrollReport(
    @Param('id', ParseUUIDPipe) reportId: string,
    @CurrentUser() user: User
  ): Promise<PayrollReportResponseDto> {
    try {
      // Mock implementation - would get report from service
      const report = {
        id: reportId,
        type: 'payroll_summary',
        generatedAt: new Date(),
        generatedBy: user.id,
        filePath: `reports/${reportId}.pdf`,
        data: {},
        period: { start: new Date(), end: new Date() }
      };

      return report;
    } catch (error) {
      throw new NotFoundException(`Payroll report not found: ${reportId}`);
    }
  }

  @Post('calendar/generate')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Generate payroll calendar',
    description: 'Generate payroll calendar for a specific year and pay period type'
  })
  @ApiBody({ type: PayrollCalendarDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Payroll calendar generated successfully'
  })
  @RoleGuard('hr_admin', 'payroll_manager')
  @Permissions('payroll:configure')
  async generatePayrollCalendar(
    @Body(ValidationPipe) calendarDto: PayrollCalendarDto,
    @CurrentUser() user: User
  ) {
    try {
      // Mock implementation - would generate payroll calendar
      const payPeriods = this.generatePayPeriods(calendarDto.year, calendarDto.payPeriodType);
      
      return {
        year: calendarDto.year,
        payPeriodType: calendarDto.payPeriodType,
        totalPeriods: payPeriods.length,
        payPeriods
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate payroll calendar: ${error.message}`);
    }
  }

  // Private helper methods
  private mapToPayrollRunResponse(payrollRun: any): PayrollRunResponseDto {
    return {
      id: payrollRun.id,
      payPeriodStart: payrollRun.payPeriodStart,
      payPeriodEnd: payrollRun.payPeriodEnd,
      payDate: payrollRun.payDate,
      status: payrollRun.status,
      payPeriodType: payrollRun.payPeriodType,
      totalEmployees: payrollRun.totalEmployees,
      totalGrossPay: payrollRun.totalGrossPay,
      totalNetPay: payrollRun.totalNetPay,
      totalTaxes: payrollRun.totalTaxes,
      totalDeductions: payrollRun.totalDeductions,
      totalEmployerCosts: payrollRun.totalEmployerCosts,
      approvedBy: payrollRun.approvedBy,
      approvedAt: payrollRun.approvedAt,
      processedBy: payrollRun.processedBy,
      processedAt: payrollRun.processedAt,
      createdAt: payrollRun.createdAt,
      updatedAt: payrollRun.updatedAt,
      notes: payrollRun.notes
    };
  }

  private mapToPaycheckResponse(paycheck: any): PaycheckResponseDto {
    return {
      id: paycheck.id,
      employeeId: paycheck.employeeId,
      payrollRunId: paycheck.payrollRunId,
      payPeriodStart: paycheck.payPeriodStart,
      payPeriodEnd: paycheck.payPeriodEnd,
      payDate: paycheck.payDate,
      grossPay: paycheck.grossPay,
      netPay: paycheck.netPay,
      totalTaxes: paycheck.totalTaxes,
      totalDeductions: paycheck.totalDeductions,
      earnings: paycheck.earnings || [],
      deductions: paycheck.deductions || [],
      taxes: paycheck.taxes || [],
      directDeposits: paycheck.directDeposits || [],
      paymentMethod: paycheck.paymentMethod,
      status: paycheck.status,
      checkNumber: paycheck.checkNumber,
      paystubGenerated: paycheck.paystubGenerated,
      createdAt: paycheck.createdAt,
      updatedAt: paycheck.updatedAt
    };
  }

  private async checkPayrollAccessPermission(user: User, employeeId: string): Promise<void> {
    // Check if user has general payroll read permission or is accessing their own data
    const hasGeneralPermission = user.permissions.includes('payroll:read');
    const isSelfAccess = user.id === employeeId && user.permissions.includes('employee:own_payroll');
    
    if (!hasGeneralPermission && !isSelfAccess) {
      throw new ForbiddenException('Insufficient permissions to access payroll data');
    }
  }

  private generatePayPeriods(year: number, payPeriodType: any): any[] {
    // Mock implementation - would generate actual pay periods based on type
    const payPeriods = [];
    const periodsPerYear = this.getPeriodsPerYear(payPeriodType);
    
    for (let i = 1; i <= periodsPerYear; i++) {
      payPeriods.push({
        periodNumber: i,
        startDate: new Date(year, 0, (i - 1) * 14 + 1), // Simplified bi-weekly calculation
        endDate: new Date(year, 0, i * 14),
        payDate: new Date(year, 0, i * 14 + 3),
        isProcessed: false
      });
    }
    
    return payPeriods;
  }

  private getPeriodsPerYear(payPeriodType: any): number {
    switch (payPeriodType) {
      case 'weekly': return 52;
      case 'bi_weekly': return 26;
      case 'semi_monthly': return 24;
      case 'monthly': return 12;
      default: return 26;
    }
  }
}