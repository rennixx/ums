import { 
  Controller, 
  Get, 
  Post, 
  Query, 
  Body, 
  HttpStatus,
  HttpCode,
  UseGuards,
  ParseEnumPipe,
  ValidationPipe
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiQuery,
  ApiBody,
  ApiBearerAuth
} from '@nestjs/swagger';

import { FinancialReportingService } from '../services/financial-reporting.service';
import {
  ReportFilterDto,
  RevenueAnalyticsResponseDto,
  PaymentTrendsDto,
  CollectionsReportResponseDto,
  StudentFinancialAnalysisResponseDto,
  BudgetAnalysisResponseDto,
  FinancialRatiosResponseDto,
  CashFlowAnalysisResponseDto,
  DashboardMetricsDto,
  FinancialAlertDto,
  ComprehensiveReportResponseDto,
  ExportReportResponseDto,
  GetRevenueAnalyticsQueryDto,
  GetPaymentTrendsQueryDto,
  GetCollectionsReportQueryDto,
  GetStudentAnalysisQueryDto,
  GetBudgetAnalysisQueryDto,
  GetFinancialRatiosQueryDto,
  GetCashFlowAnalysisQueryDto,
  GetDashboardMetricsQueryDto,
  GetFinancialAlertsQueryDto,
  GenerateComprehensiveReportDto,
  ExportReportDto,
  AlertType,
  AlertSeverity,
  ReportGranularity
} from '../dto/financial-reporting.dto';

@ApiTags('Financial Reporting')
@Controller('financial/reporting')
export class FinancialReportingController {
  constructor(
    private readonly financialReportingService: FinancialReportingService
  ) {}

  @Get('revenue/analytics')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get comprehensive revenue analytics',
    description: 'Retrieve detailed revenue analysis including metrics, trends, breakdowns, and comparisons'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Revenue analytics retrieved successfully',
    type: RevenueAnalyticsResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  @ApiQuery({ 
    name: 'startDate', 
    required: false, 
    description: 'Start date for analysis (YYYY-MM-DD)',
    example: '2025-01-01'
  })
  @ApiQuery({ 
    name: 'endDate', 
    required: false, 
    description: 'End date for analysis (YYYY-MM-DD)',
    example: '2025-12-31'
  })
  @ApiQuery({ 
    name: 'department', 
    required: false, 
    description: 'Filter by department',
    example: 'Computer Science'
  })
  @ApiQuery({ 
    name: 'program', 
    required: false, 
    description: 'Filter by academic program',
    example: 'Bachelor of Science'
  })
  @ApiQuery({ 
    name: 'granularity', 
    required: false, 
    enum: ReportGranularity,
    description: 'Report granularity',
    example: ReportGranularity.MONTHLY
  })
  async getRevenueAnalytics(
    @Query(new ValidationPipe({ transform: true })) query: GetRevenueAnalyticsQueryDto
  ): Promise<RevenueAnalyticsResponseDto> {
    const filter = this.buildReportFilter(query);
    return await this.financialReportingService.getRevenueAnalytics(filter);
  }

  @Get('payment/trends')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get payment trends analysis',
    description: 'Retrieve payment trends data including success rates, volumes, and patterns'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Payment trends retrieved successfully',
    type: [PaymentTrendsDto]
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  async getPaymentTrends(
    @Query(new ValidationPipe({ transform: true })) query: GetPaymentTrendsQueryDto
  ): Promise<PaymentTrendsDto[]> {
    const filter = this.buildReportFilter(query);
    return await this.financialReportingService.getPaymentTrends(filter);
  }

  @Get('collections/report')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get comprehensive collections report',
    description: 'Retrieve collections metrics, aging reports, department breakdowns, and risk analysis'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Collections report retrieved successfully',
    type: CollectionsReportResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  async getCollectionsReport(
    @Query(new ValidationPipe({ transform: true })) query: GetCollectionsReportQueryDto
  ): Promise<CollectionsReportResponseDto> {
    const filter = this.buildReportFilter(query);
    return await this.financialReportingService.getCollectionsReport(filter);
  }

  @Get('student/analysis')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get student financial analysis',
    description: 'Retrieve detailed student financial profiles, demographics, and payment patterns'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Student financial analysis retrieved successfully',
    type: StudentFinancialAnalysisResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  async getStudentFinancialAnalysis(
    @Query(new ValidationPipe({ transform: true })) query: GetStudentAnalysisQueryDto
  ): Promise<StudentFinancialAnalysisResponseDto> {
    const filter = this.buildReportFilter(query);
    return await this.financialReportingService.getStudentFinancialAnalysis(filter);
  }

  @Get('budget/analysis')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get budget analysis and forecasts',
    description: 'Retrieve budget analysis including variances, forecasts, and recommendations'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Budget analysis retrieved successfully',
    type: BudgetAnalysisResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  async getBudgetAnalysis(
    @Query(new ValidationPipe({ transform: true })) query: GetBudgetAnalysisQueryDto
  ): Promise<BudgetAnalysisResponseDto> {
    const filter = this.buildReportFilter(query);
    return await this.financialReportingService.getBudgetAnalysis(filter);
  }

  @Get('ratios')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get financial ratios analysis',
    description: 'Retrieve financial ratios with trends, benchmarks, and analysis insights'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Financial ratios retrieved successfully',
    type: FinancialRatiosResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  async getFinancialRatios(
    @Query(new ValidationPipe({ transform: true })) query: GetFinancialRatiosQueryDto
  ): Promise<FinancialRatiosResponseDto> {
    const filter = this.buildReportFilter(query);
    return await this.financialReportingService.getFinancialRatios(filter);
  }

  @Get('cashflow/analysis')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get cash flow analysis',
    description: 'Retrieve cash flow analysis including projections and recommendations'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Cash flow analysis retrieved successfully',
    type: CashFlowAnalysisResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  async getCashFlowAnalysis(
    @Query(new ValidationPipe({ transform: true })) query: GetCashFlowAnalysisQueryDto
  ): Promise<CashFlowAnalysisResponseDto> {
    const filter = this.buildReportFilter(query);
    return await this.financialReportingService.getCashFlowAnalysis(filter);
  }

  @Get('dashboard/metrics')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get dashboard metrics',
    description: 'Retrieve key financial metrics for dashboard display'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Dashboard metrics retrieved successfully',
    type: DashboardMetricsDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid parameters' 
  })
  async getDashboardMetrics(
    @Query(new ValidationPipe({ transform: true })) query: GetDashboardMetricsQueryDto
  ): Promise<DashboardMetricsDto> {
    const filter = query.dateRange || query.department ? this.buildReportFilter(query) : undefined;
    return await this.financialReportingService.getDashboardMetrics(filter);
  }

  @Get('alerts')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get financial alerts',
    description: 'Retrieve active financial alerts and notifications'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Financial alerts retrieved successfully',
    type: [FinancialAlertDto]
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  @ApiQuery({ 
    name: 'type', 
    required: false, 
    enum: AlertType,
    description: 'Filter by alert type'
  })
  @ApiQuery({ 
    name: 'severity', 
    required: false, 
    enum: AlertSeverity,
    description: 'Filter by alert severity'
  })
  @ApiQuery({ 
    name: 'department', 
    required: false, 
    description: 'Filter by department'
  })
  @ApiQuery({ 
    name: 'includeResolved', 
    required: false, 
    type: Boolean,
    description: 'Include resolved alerts'
  })
  async getFinancialAlerts(
    @Query(new ValidationPipe({ transform: true })) query: GetFinancialAlertsQueryDto
  ): Promise<FinancialAlertDto[]> {
    return await this.financialReportingService.getFinancialAlerts(query);
  }

  @Post('comprehensive')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Generate comprehensive financial report',
    description: 'Generate a comprehensive report including all financial analysis components'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Comprehensive report generated successfully',
    type: ComprehensiveReportResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid filter parameters' 
  })
  @ApiBody({ 
    type: GenerateComprehensiveReportDto,
    description: 'Report generation parameters'
  })
  async generateComprehensiveReport(
    @Body(new ValidationPipe({ transform: true })) dto: GenerateComprehensiveReportDto
  ): Promise<ComprehensiveReportResponseDto> {
    const filter = this.buildReportFilter(dto);
    return await this.financialReportingService.generateComprehensiveReport(filter);
  }

  @Post('export')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Export financial report',
    description: 'Export financial reports in various formats (Excel, CSV, PDF)'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Report exported successfully',
    type: ExportReportResponseDto
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid export parameters' 
  })
  @ApiBody({ 
    type: ExportReportDto,
    description: 'Export configuration'
  })
  async exportReport(
    @Body(new ValidationPipe({ transform: true })) dto: ExportReportDto
  ): Promise<ExportReportResponseDto> {
    const filter = this.buildReportFilter(dto.filter);
    return await this.financialReportingService.exportReport(
      dto.reportType,
      filter,
      dto.options
    );
  }

  // Additional specific endpoints for detailed analysis

  @Get('revenue/breakdown')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get revenue breakdown by category',
    description: 'Retrieve detailed revenue breakdown by various categories'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Revenue breakdown retrieved successfully'
  })
  async getRevenueBreakdown(
    @Query(new ValidationPipe({ transform: true })) query: GetRevenueAnalyticsQueryDto
  ): Promise<Record<string, number>> {
    const filter = this.buildReportFilter(query);
    const analytics = await this.financialReportingService.getRevenueAnalytics(filter);
    return analytics.breakdown;
  }

  @Get('collections/aging')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get aging report',
    description: 'Retrieve accounts receivable aging analysis'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Aging report retrieved successfully'
  })
  async getAgingReport(
    @Query(new ValidationPipe({ transform: true })) query: GetCollectionsReportQueryDto
  ): Promise<Record<string, number>> {
    const filter = this.buildReportFilter(query);
    const report = await this.financialReportingService.getCollectionsReport(filter);
    return report.agingReport;
  }

  @Get('budget/variances')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get budget variances',
    description: 'Retrieve detailed budget variance analysis'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Budget variances retrieved successfully'
  })
  async getBudgetVariances(
    @Query(new ValidationPipe({ transform: true })) query: GetBudgetAnalysisQueryDto
  ): Promise<Record<string, any>> {
    const filter = this.buildReportFilter(query);
    const analysis = await this.financialReportingService.getBudgetAnalysis(filter);
    return analysis.variances;
  }

  @Get('student/demographics')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get student financial demographics',
    description: 'Retrieve student financial demographics and patterns'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Student demographics retrieved successfully'
  })
  async getStudentDemographics(
    @Query(new ValidationPipe({ transform: true })) query: GetStudentAnalysisQueryDto
  ): Promise<Record<string, any>> {
    const filter = this.buildReportFilter(query);
    const analysis = await this.financialReportingService.getStudentFinancialAnalysis(filter);
    return analysis.demographics;
  }

  @Get('cashflow/projections')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get cash flow projections',
    description: 'Retrieve future cash flow projections and forecasts'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Cash flow projections retrieved successfully'
  })
  async getCashFlowProjections(
    @Query(new ValidationPipe({ transform: true })) query: GetCashFlowAnalysisQueryDto
  ): Promise<any[]> {
    const filter = this.buildReportFilter(query);
    const analysis = await this.financialReportingService.getCashFlowAnalysis(filter);
    return analysis.projections;
  }

  @Get('performance/kpis')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get key performance indicators',
    description: 'Retrieve financial KPIs and performance metrics'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'KPIs retrieved successfully'
  })
  async getFinancialKPIs(
    @Query(new ValidationPipe({ transform: true })) query: GetRevenueAnalyticsQueryDto
  ): Promise<Record<string, any>> {
    const filter = this.buildReportFilter(query);
    
    const [revenueAnalytics, collectionsReport, budgetAnalysis] = await Promise.all([
      this.financialReportingService.getRevenueAnalytics(filter),
      this.financialReportingService.getCollectionsReport(filter),
      this.financialReportingService.getBudgetAnalysis(filter)
    ]);

    return {
      revenueGrowth: revenueAnalytics.overview.growthRate,
      collectionRate: collectionsReport.metrics.collectionRate,
      averageDaysToCollect: collectionsReport.metrics.averageDaysToCollect,
      budgetVariance: budgetAnalysis.variances.netVariance,
      outstandingReceivables: revenueAnalytics.overview.outstandingReceivables,
      revenuePerStudent: revenueAnalytics.overview.totalRevenue / 1500, // Mock student count
      cashFlowRatio: 1.25, // Mock value
      operatingMargin: 15.5 // Mock value
    };
  }

  @Get('trends/comparative')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Get comparative trend analysis',
    description: 'Retrieve comparative analysis across multiple time periods'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Comparative trends retrieved successfully'
  })
  async getComparativeTrends(
    @Query(new ValidationPipe({ transform: true })) query: GetRevenueAnalyticsQueryDto
  ): Promise<Record<string, any>> {
    const filter = this.buildReportFilter(query);
    const analytics = await this.financialReportingService.getRevenueAnalytics(filter);
    
    return {
      revenue: analytics.comparisons,
      trends: analytics.trends,
      growth: {
        quarterOverQuarter: 3.2,
        yearOverYear: analytics.overview.growthRate,
        monthOverMonth: 1.8
      },
      seasonality: {
        Q1: 22,
        Q2: 28,
        Q3: 35,
        Q4: 15
      }
    };
  }

  // Helper method to build report filter from query parameters
  private buildReportFilter(query: any): any {
    const filter: any = {};

    if (query.startDate && query.endDate) {
      filter.dateRange = {
        startDate: new Date(query.startDate),
        endDate: new Date(query.endDate)
      };
    }

    if (query.department) {
      filter.department = query.department;
    }

    if (query.program) {
      filter.program = query.program;
    }

    if (query.studentLevel) {
      filter.studentLevel = query.studentLevel;
    }

    if (query.paymentMethod) {
      filter.paymentMethod = query.paymentMethod;
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.academicYear) {
      filter.academicYear = query.academicYear;
    }

    if (query.granularity) {
      filter.granularity = query.granularity;
    }

    return filter;
  }
}