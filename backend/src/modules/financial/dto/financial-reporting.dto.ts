import { 
  IsOptional, 
  IsString, 
  IsNumber, 
  IsDate, 
  IsEnum, 
  IsArray, 
  IsBoolean, 
  ValidateNested, 
  Min, 
  Max,
  IsDecimal,
  ArrayNotEmpty,
  IsNotEmpty,
  IsDateString
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Enums
export enum ReportGranularity {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly'
}

export enum ExportFormat {
  XLSX = 'xlsx',
  CSV = 'csv',
  PDF = 'pdf'
}

export enum DetailLevel {
  SUMMARY = 'summary',
  DETAILED = 'detailed',
  FULL = 'full'
}

export enum AlertType {
  REVENUE_DECLINE = 'revenue_decline',
  COLLECTION_ISSUE = 'collection_issue',
  BUDGET_VARIANCE = 'budget_variance',
  CASH_FLOW = 'cash_flow',
  COMPLIANCE = 'compliance'
}

export enum AlertSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum FinancialStatus {
  GOOD = 'good',
  WARNING = 'warning',
  CRITICAL = 'critical'
}

export enum TrendDirection {
  IMPROVING = 'improving',
  STABLE = 'stable',
  DECLINING = 'declining'
}

// Base DTOs
export class DateRangeDto {
  @ApiProperty({
    description: 'Start date for the report period',
    example: '2025-01-01',
    type: String
  })
  @IsDateString()
  startDate: string;

  @ApiProperty({
    description: 'End date for the report period',
    example: '2025-12-31',
    type: String
  })
  @IsDateString()
  endDate: string;
}

export class ReportFilterDto {
  @ApiPropertyOptional({
    description: 'Date range for the report',
    type: DateRangeDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DateRangeDto)
  dateRange?: DateRangeDto;

  @ApiPropertyOptional({
    description: 'Filter by department',
    example: 'Computer Science'
  })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({
    description: 'Filter by academic program',
    example: 'Bachelor of Science'
  })
  @IsOptional()
  @IsString()
  program?: string;

  @ApiPropertyOptional({
    description: 'Filter by student level',
    example: 'Undergraduate'
  })
  @IsOptional()
  @IsString()
  studentLevel?: string;

  @ApiPropertyOptional({
    description: 'Filter by payment method',
    example: 'Credit Card'
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({
    description: 'Filter by status',
    example: 'Active'
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({
    description: 'Filter by academic year',
    example: '2024-2025'
  })
  @IsOptional()
  @IsString()
  academicYear?: string;

  @ApiPropertyOptional({
    description: 'Report granularity',
    enum: ReportGranularity,
    example: ReportGranularity.MONTHLY
  })
  @IsOptional()
  @IsEnum(ReportGranularity)
  granularity?: ReportGranularity;
}

// Response DTOs
export class RevenueMetricsDto {
  @ApiProperty({
    description: 'Total revenue amount',
    example: 2150000
  })
  @IsNumber()
  totalRevenue: number;

  @ApiProperty({
    description: 'Tuition revenue amount',
    example: 1800000
  })
  @IsNumber()
  tuitionRevenue: number;

  @ApiProperty({
    description: 'Fee revenue amount',
    example: 275000
  })
  @IsNumber()
  feeRevenue: number;

  @ApiProperty({
    description: 'Auxiliary revenue amount',
    example: 75000
  })
  @IsNumber()
  auxillaryRevenue: number;

  @ApiProperty({
    description: 'Revenue growth rate percentage',
    example: 5.2
  })
  @IsNumber()
  growthRate: number;

  @ApiProperty({
    description: 'Projected revenue amount',
    example: 2260000
  })
  @IsNumber()
  projectedRevenue: number;

  @ApiProperty({
    description: 'Outstanding receivables amount',
    example: 145000
  })
  @IsNumber()
  outstandingReceivables: number;

  @ApiProperty({
    description: 'Collection rate percentage',
    example: 94.5
  })
  @IsNumber()
  collectionRate: number;
}

export class PaymentTrendsDto {
  @ApiProperty({
    description: 'Time period',
    example: '2025-01'
  })
  @IsString()
  period: string;

  @ApiProperty({
    description: 'Total payments amount',
    example: 180000
  })
  @IsNumber()
  totalPayments: number;

  @ApiProperty({
    description: 'Average payment amount',
    example: 1200
  })
  @IsNumber()
  averagePaymentAmount: number;

  @ApiProperty({
    description: 'Number of payments',
    example: 150
  })
  @IsNumber()
  paymentCount: number;

  @ApiProperty({
    description: 'Payment success rate percentage',
    example: 96.5
  })
  @IsNumber()
  successRate: number;

  @ApiProperty({
    description: 'Payment failure rate percentage',
    example: 3.5
  })
  @IsNumber()
  failureRate: number;

  @ApiProperty({
    description: 'Total refund amount',
    example: 2500
  })
  @IsNumber()
  refundAmount: number;

  @ApiProperty({
    description: 'Total dispute amount',
    example: 800
  })
  @IsNumber()
  disputeAmount: number;

  @ApiProperty({
    description: 'Net payments amount',
    example: 176700
  })
  @IsNumber()
  netPayments: number;
}

export class CollectionMetricsDto {
  @ApiProperty({
    description: 'Total outstanding amount',
    example: 145000
  })
  @IsNumber()
  totalOutstanding: number;

  @ApiProperty({
    description: 'Current due amount',
    example: 85000
  })
  @IsNumber()
  currentDue: number;

  @ApiProperty({
    description: 'Past due 30 days amount',
    example: 35000
  })
  @IsNumber()
  pastDue30: number;

  @ApiProperty({
    description: 'Past due 60 days amount',
    example: 15000
  })
  @IsNumber()
  pastDue60: number;

  @ApiProperty({
    description: 'Past due 90 days amount',
    example: 8000
  })
  @IsNumber()
  pastDue90: number;

  @ApiProperty({
    description: 'Past due 120+ days amount',
    example: 2000
  })
  @IsNumber()
  pastDue120Plus: number;

  @ApiProperty({
    description: 'Collection rate percentage',
    example: 94.5
  })
  @IsNumber()
  collectionRate: number;

  @ApiProperty({
    description: 'Average days to collect',
    example: 28
  })
  @IsNumber()
  averageDaysToCollect: number;

  @ApiProperty({
    description: 'Write-off amount',
    example: 5000
  })
  @IsNumber()
  writeOffAmount: number;
}

export class PaymentRecordDto {
  @ApiProperty({
    description: 'Payment date',
    example: '2025-01-15T10:30:00Z'
  })
  @IsDate()
  @Type(() => Date)
  date: Date;

  @ApiProperty({
    description: 'Payment amount',
    example: 1500
  })
  @IsNumber()
  amount: number;

  @ApiProperty({
    description: 'Payment method',
    example: 'Credit Card'
  })
  @IsString()
  method: string;

  @ApiProperty({
    description: 'Payment description',
    example: 'Tuition Payment'
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Payment status',
    example: 'Completed'
  })
  @IsString()
  status: string;
}

export class StudentFinancialProfileDto {
  @ApiProperty({
    description: 'Student ID',
    example: 'stu_001'
  })
  @IsString()
  studentId: string;

  @ApiProperty({
    description: 'Student name',
    example: 'John Doe'
  })
  @IsString()
  studentName: string;

  @ApiProperty({
    description: 'Academic level',
    example: 'Senior'
  })
  @IsString()
  academicLevel: string;

  @ApiProperty({
    description: 'Academic program',
    example: 'Computer Science'
  })
  @IsString()
  program: string;

  @ApiProperty({
    description: 'Total charges amount',
    example: 15000
  })
  @IsNumber()
  totalCharges: number;

  @ApiProperty({
    description: 'Total payments amount',
    example: 12000
  })
  @IsNumber()
  totalPayments: number;

  @ApiProperty({
    description: 'Outstanding balance amount',
    example: 3000
  })
  @IsNumber()
  outstandingBalance: number;

  @ApiProperty({
    description: 'Financial aid amount',
    example: 5000
  })
  @IsNumber()
  financialAidAmount: number;

  @ApiProperty({
    description: 'Payment plan amount',
    example: 0
  })
  @IsNumber()
  paymentPlanAmount: number;

  @ApiProperty({
    description: 'Last payment date',
    example: '2025-08-15T00:00:00Z'
  })
  @IsDate()
  @Type(() => Date)
  lastPaymentDate: Date;

  @ApiProperty({
    description: 'Payment history',
    type: [PaymentRecordDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentRecordDto)
  paymentHistory: PaymentRecordDto[];

  @ApiProperty({
    description: 'Risk score (0-100)',
    example: 75
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  riskScore: number;
}

export class DepartmentFinancialsDto {
  @ApiProperty({
    description: 'Department ID',
    example: 'dept_001'
  })
  @IsString()
  departmentId: string;

  @ApiProperty({
    description: 'Department name',
    example: 'Computer Science'
  })
  @IsString()
  departmentName: string;

  @ApiProperty({
    description: 'Department revenue',
    example: 450000
  })
  @IsNumber()
  revenue: number;

  @ApiProperty({
    description: 'Department expenses',
    example: 380000
  })
  @IsNumber()
  expenses: number;

  @ApiProperty({
    description: 'Net income',
    example: 70000
  })
  @IsNumber()
  netIncome: number;

  @ApiProperty({
    description: 'Budget variance percentage',
    example: 5.2
  })
  @IsNumber()
  budgetVariance: number;

  @ApiProperty({
    description: 'Enrollment count',
    example: 320
  })
  @IsNumber()
  enrollmentCount: number;

  @ApiProperty({
    description: 'Revenue per student',
    example: 1406.25
  })
  @IsNumber()
  revenuePerStudent: number;
}

export class FinancialForecastDto {
  @ApiProperty({
    description: 'Forecast period',
    example: 'Q4 2025'
  })
  @IsString()
  period: string;

  @ApiProperty({
    description: 'Projected revenue',
    example: 550000
  })
  @IsNumber()
  projectedRevenue: number;

  @ApiProperty({
    description: 'Projected expenses',
    example: 480000
  })
  @IsNumber()
  projectedExpenses: number;

  @ApiProperty({
    description: 'Projected net income',
    example: 70000
  })
  @IsNumber()
  projectedNetIncome: number;

  @ApiProperty({
    description: 'Confidence level percentage',
    example: 85
  })
  @IsNumber()
  @Min(0)
  @Max(100)
  confidenceLevel: number;

  @ApiProperty({
    description: 'Key assumptions',
    example: ['Enrollment remains stable', 'No major economic disruption']
  })
  @IsArray()
  @IsString({ each: true })
  keyAssumptions: string[];

  @ApiProperty({
    description: 'Risk factors',
    example: ['Competition from online programs', 'Economic uncertainty']
  })
  @IsArray()
  @IsString({ each: true })
  riskFactors: string[];
}

export class BudgetAnalysisDto {
  @ApiProperty({
    description: 'Category ID',
    example: 'cat_001'
  })
  @IsString()
  categoryId: string;

  @ApiProperty({
    description: 'Category name',
    example: 'Instruction'
  })
  @IsString()
  categoryName: string;

  @ApiProperty({
    description: 'Budgeted amount',
    example: 1200000
  })
  @IsNumber()
  budgetedAmount: number;

  @ApiProperty({
    description: 'Actual amount',
    example: 1180000
  })
  @IsNumber()
  actualAmount: number;

  @ApiProperty({
    description: 'Variance amount',
    example: -20000
  })
  @IsNumber()
  variance: number;

  @ApiProperty({
    description: 'Variance percentage',
    example: -1.67
  })
  @IsNumber()
  variancePercentage: number;

  @ApiProperty({
    description: 'Forecast amount',
    example: 1190000
  })
  @IsNumber()
  forecastAmount: number;

  @ApiProperty({
    description: 'Utilization rate percentage',
    example: 98.33
  })
  @IsNumber()
  utilizationRate: number;
}

export class FinancialRatioDto {
  @ApiProperty({
    description: 'Ratio name',
    example: 'Collection Ratio'
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Ratio value',
    example: 94.5
  })
  @IsNumber()
  value: number;

  @ApiProperty({
    description: 'Benchmark value',
    example: 95.0
  })
  @IsNumber()
  benchmark: number;

  @ApiProperty({
    description: 'Ratio status',
    enum: FinancialStatus,
    example: FinancialStatus.WARNING
  })
  @IsEnum(FinancialStatus)
  status: FinancialStatus;

  @ApiProperty({
    description: 'Trend direction',
    enum: TrendDirection,
    example: TrendDirection.IMPROVING
  })
  @IsEnum(TrendDirection)
  trend: TrendDirection;

  @ApiProperty({
    description: 'Ratio description',
    example: 'Percentage of receivables collected'
  })
  @IsString()
  description: string;
}

export class CashFlowAnalysisDto {
  @ApiProperty({
    description: 'Analysis period',
    example: 'January 2025'
  })
  @IsString()
  period: string;

  @ApiProperty({
    description: 'Cash inflows',
    example: 180000
  })
  @IsNumber()
  cashInflows: number;

  @ApiProperty({
    description: 'Cash outflows',
    example: 165000
  })
  @IsNumber()
  cashOutflows: number;

  @ApiProperty({
    description: 'Net cash flow',
    example: 15000
  })
  @IsNumber()
  netCashFlow: number;

  @ApiProperty({
    description: 'Operating cash flow',
    example: 18000
  })
  @IsNumber()
  operatingCashFlow: number;

  @ApiProperty({
    description: 'Investing cash flow',
    example: -5000
  })
  @IsNumber()
  investingCashFlow: number;

  @ApiProperty({
    description: 'Financing cash flow',
    example: 2000
  })
  @IsNumber()
  financingCashFlow: number;

  @ApiProperty({
    description: 'Ending cash balance',
    example: 85000
  })
  @IsNumber()
  endingCashBalance: number;
}

export class FinancialAlertDto {
  @ApiProperty({
    description: 'Alert ID',
    example: 'alert_001'
  })
  @IsString()
  id: string;

  @ApiProperty({
    description: 'Alert type',
    enum: AlertType,
    example: AlertType.COLLECTION_ISSUE
  })
  @IsEnum(AlertType)
  type: AlertType;

  @ApiProperty({
    description: 'Alert severity',
    enum: AlertSeverity,
    example: AlertSeverity.MEDIUM
  })
  @IsEnum(AlertSeverity)
  severity: AlertSeverity;

  @ApiProperty({
    description: 'Alert title',
    example: 'Aging Receivables Increase'
  })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Alert description',
    example: 'Past due receivables increased by 15% this month'
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Affected amount',
    example: 25000
  })
  @IsNumber()
  affectedAmount: number;

  @ApiPropertyOptional({
    description: 'Affected department',
    example: 'Student Accounts'
  })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiProperty({
    description: 'Recommended action',
    example: 'Review collection procedures and contact high-balance accounts'
  })
  @IsString()
  recommendedAction: string;

  @ApiProperty({
    description: 'Creation date',
    example: '2025-01-15T10:30:00Z'
  })
  @IsDate()
  @Type(() => Date)
  createdAt: Date;

  @ApiPropertyOptional({
    description: 'Resolution date',
    example: '2025-01-16T14:20:00Z'
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  resolvedAt?: Date;
}

export class DashboardMetricsDto {
  @ApiProperty({
    description: 'Total revenue',
    example: 2150000
  })
  @IsNumber()
  totalRevenue: number;

  @ApiProperty({
    description: 'Total students',
    example: 1500
  })
  @IsNumber()
  totalStudents: number;

  @ApiProperty({
    description: 'Average revenue per student',
    example: 1433.33
  })
  @IsNumber()
  averageRevenuePerStudent: number;

  @ApiProperty({
    description: 'Collection rate percentage',
    example: 94.5
  })
  @IsNumber()
  collectionRate: number;

  @ApiProperty({
    description: 'Outstanding receivables',
    example: 145000
  })
  @IsNumber()
  outstandingReceivables: number;

  @ApiProperty({
    description: 'Cash flow',
    example: 45000
  })
  @IsNumber()
  cashFlow: number;

  @ApiProperty({
    description: 'Budget variance percentage',
    example: -2.5
  })
  @IsNumber()
  budgetVariance: number;

  @ApiProperty({
    description: 'Financial aid distributed',
    example: 750000
  })
  @IsNumber()
  financialAidDistributed: number;

  @ApiProperty({
    description: 'Recent payments',
    type: [PaymentRecordDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentRecordDto)
  recentPayments: PaymentRecordDto[];

  @ApiProperty({
    description: 'Active alerts',
    type: [FinancialAlertDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FinancialAlertDto)
  alerts: FinancialAlertDto[];
}

// Complex Response DTOs
export class RevenueAnalyticsResponseDto {
  @ApiProperty({
    description: 'Revenue overview metrics',
    type: RevenueMetricsDto
  })
  @ValidateNested()
  @Type(() => RevenueMetricsDto)
  overview: RevenueMetricsDto;

  @ApiProperty({
    description: 'Payment trends data',
    type: [PaymentTrendsDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentTrendsDto)
  trends: PaymentTrendsDto[];

  @ApiProperty({
    description: 'Revenue breakdown by category',
    example: {
      'Undergraduate Tuition': 1200000,
      'Graduate Tuition': 600000,
      'Technology Fee': 85000
    }
  })
  breakdown: Record<string, number>;

  @ApiProperty({
    description: 'Revenue comparisons',
    example: {
      yearOverYear: {
        current: 2150000,
        previous: 2040000,
        change: 5.4
      }
    }
  })
  comparisons: Record<string, any>;
}

export class CollectionsReportResponseDto {
  @ApiProperty({
    description: 'Collection metrics',
    type: CollectionMetricsDto
  })
  @ValidateNested()
  @Type(() => CollectionMetricsDto)
  metrics: CollectionMetricsDto;

  @ApiProperty({
    description: 'Aging report breakdown',
    example: {
      'Current (0-30 days)': 85000,
      'Past Due 31-60 days': 35000
    }
  })
  agingReport: Record<string, number>;

  @ApiProperty({
    description: 'Department financial breakdown',
    type: [DepartmentFinancialsDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DepartmentFinancialsDto)
  departmentBreakdown: DepartmentFinancialsDto[];

  @ApiProperty({
    description: 'High-risk student analysis',
    type: [StudentFinancialProfileDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StudentFinancialProfileDto)
  riskAnalysis: StudentFinancialProfileDto[];
}

export class StudentFinancialAnalysisResponseDto {
  @ApiProperty({
    description: 'Student financial profiles',
    type: [StudentFinancialProfileDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StudentFinancialProfileDto)
  profiles: StudentFinancialProfileDto[];

  @ApiProperty({
    description: 'Student demographics analysis',
    example: {
      byLevel: { 'Freshman': 25, 'Sophomore': 22 },
      byProgram: { 'Computer Science': 30, 'Business': 25 }
    }
  })
  demographics: Record<string, any>;

  @ApiProperty({
    description: 'Payment patterns analysis',
    example: {
      averagePaymentAmount: 1250,
      mostCommonPaymentMethod: 'Credit Card'
    }
  })
  paymentPatterns: Record<string, any>;

  @ApiProperty({
    description: 'Financial aid impact analysis',
    example: {
      totalAidDistributed: 750000,
      averageAidPerStudent: 2500
    }
  })
  financialAidImpact: Record<string, any>;
}

export class BudgetAnalysisResponseDto {
  @ApiProperty({
    description: 'Budget analysis summary',
    type: [BudgetAnalysisDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BudgetAnalysisDto)
  summary: BudgetAnalysisDto[];

  @ApiProperty({
    description: 'Budget variances analysis',
    example: {
      favorableVariances: 125000,
      unfavorableVariances: -85000
    }
  })
  variances: Record<string, any>;

  @ApiProperty({
    description: 'Financial forecasts',
    type: [FinancialForecastDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FinancialForecastDto)
  forecasts: FinancialForecastDto[];

  @ApiProperty({
    description: 'Budget recommendations',
    example: [
      'Review spending in categories with significant unfavorable variances',
      'Reallocate budget from underutilized categories'
    ]
  })
  @IsArray()
  @IsString({ each: true })
  recommendations: string[];
}

export class FinancialRatiosResponseDto {
  @ApiProperty({
    description: 'Financial ratios',
    type: [FinancialRatioDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FinancialRatioDto)
  ratios: FinancialRatioDto[];

  @ApiProperty({
    description: 'Ratio trends analysis',
    example: {
      improving: 3,
      stable: 2,
      declining: 1
    }
  })
  trends: Record<string, any>;

  @ApiProperty({
    description: 'Benchmark comparisons',
    example: {
      aboveBenchmark: 4,
      atBenchmark: 1,
      belowBenchmark: 1
    }
  })
  benchmarks: Record<string, any>;

  @ApiProperty({
    description: 'Ratio analysis insights',
    example: [
      'Collection ratio slightly below benchmark but improving',
      'Overall financial health indicators are positive'
    ]
  })
  @IsArray()
  @IsString({ each: true })
  analysis: string[];
}

export class CashFlowAnalysisResponseDto {
  @ApiProperty({
    description: 'Cash flow analysis data',
    type: [CashFlowAnalysisDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CashFlowAnalysisDto)
  cashFlows: CashFlowAnalysisDto[];

  @ApiProperty({
    description: 'Cash flow projections',
    type: [CashFlowAnalysisDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CashFlowAnalysisDto)
  projections: CashFlowAnalysisDto[];

  @ApiProperty({
    description: 'Cash flow analysis insights',
    example: {
      averageMonthlyInflow: 175000,
      averageMonthlyOutflow: 160000,
      volatility: 'Low'
    }
  })
  analysis: Record<string, any>;

  @ApiProperty({
    description: 'Cash flow recommendations',
    example: [
      'Maintain cash reserves for seasonal fluctuations',
      'Consider investment opportunities for excess cash'
    ]
  })
  @IsArray()
  @IsString({ each: true })
  recommendations: string[];
}

export class ComprehensiveReportResponseDto {
  @ApiProperty({
    description: 'Executive summary',
    example: {
      totalRevenue: 2150000,
      collectionRate: 94.5,
      budgetVariance: 2.4,
      cashPosition: 'Strong'
    }
  })
  summary: Record<string, any>;

  @ApiProperty({
    description: 'Revenue analytics',
    type: RevenueAnalyticsResponseDto
  })
  @ValidateNested()
  @Type(() => RevenueAnalyticsResponseDto)
  revenue: RevenueAnalyticsResponseDto;

  @ApiProperty({
    description: 'Collections report',
    type: CollectionsReportResponseDto
  })
  @ValidateNested()
  @Type(() => CollectionsReportResponseDto)
  collections: CollectionsReportResponseDto;

  @ApiProperty({
    description: 'Budget analysis',
    type: BudgetAnalysisResponseDto
  })
  @ValidateNested()
  @Type(() => BudgetAnalysisResponseDto)
  budget: BudgetAnalysisResponseDto;

  @ApiProperty({
    description: 'Cash flow analysis',
    type: CashFlowAnalysisResponseDto
  })
  @ValidateNested()
  @Type(() => CashFlowAnalysisResponseDto)
  cashFlow: CashFlowAnalysisResponseDto;

  @ApiProperty({
    description: 'Comprehensive recommendations',
    example: [
      'Focus on improving collection processes for past due accounts',
      'Consider expanding programs with highest revenue per student'
    ]
  })
  @IsArray()
  @IsString({ each: true })
  recommendations: string[];
}

// Export Options DTO
export class ExportOptionsDto {
  @ApiProperty({
    description: 'Export format',
    enum: ExportFormat,
    example: ExportFormat.XLSX
  })
  @IsEnum(ExportFormat)
  format: ExportFormat;

  @ApiProperty({
    description: 'Include charts in export',
    example: true
  })
  @IsBoolean()
  includeCharts: boolean;

  @ApiProperty({
    description: 'Detail level',
    enum: DetailLevel,
    example: DetailLevel.DETAILED
  })
  @IsEnum(DetailLevel)
  detailLevel: DetailLevel;

  @ApiProperty({
    description: 'Sections to include',
    example: ['revenue', 'collections', 'budget']
  })
  @IsArray()
  @IsString({ each: true })
  @ArrayNotEmpty()
  sections: string[];
}

export class ExportReportResponseDto {
  @ApiProperty({
    description: 'Generated filename',
    example: 'revenue_report_2025-01-15.xlsx'
  })
  @IsString()
  filename: string;

  @ApiProperty({
    description: 'Download URL',
    example: '/api/reports/download/revenue_report_2025-01-15.xlsx'
  })
  @IsString()
  downloadUrl: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 51200
  })
  @IsNumber()
  size: number;
}

// Query DTOs for API endpoints
export class GetRevenueAnalyticsQueryDto extends ReportFilterDto {}

export class GetPaymentTrendsQueryDto extends ReportFilterDto {}

export class GetCollectionsReportQueryDto extends ReportFilterDto {}

export class GetStudentAnalysisQueryDto extends ReportFilterDto {}

export class GetBudgetAnalysisQueryDto extends ReportFilterDto {}

export class GetFinancialRatiosQueryDto extends ReportFilterDto {}

export class GetCashFlowAnalysisQueryDto extends ReportFilterDto {}

export class GetDashboardMetricsQueryDto {
  @ApiPropertyOptional({
    description: 'Optional date range filter',
    type: DateRangeDto
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DateRangeDto)
  dateRange?: DateRangeDto;

  @ApiPropertyOptional({
    description: 'Optional department filter',
    example: 'Computer Science'
  })
  @IsOptional()
  @IsString()
  department?: string;
}

export class GetFinancialAlertsQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by alert type',
    enum: AlertType
  })
  @IsOptional()
  @IsEnum(AlertType)
  type?: AlertType;

  @ApiPropertyOptional({
    description: 'Filter by alert severity',
    enum: AlertSeverity
  })
  @IsOptional()
  @IsEnum(AlertSeverity)
  severity?: AlertSeverity;

  @ApiPropertyOptional({
    description: 'Filter by department',
    example: 'Student Accounts'
  })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({
    description: 'Include resolved alerts',
    example: false
  })
  @IsOptional()
  @IsBoolean()
  includeResolved?: boolean;
}

export class GenerateComprehensiveReportDto extends ReportFilterDto {
  @ApiPropertyOptional({
    description: 'Include executive summary',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  includeExecutiveSummary?: boolean;

  @ApiPropertyOptional({
    description: 'Include detailed analysis',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  includeDetailedAnalysis?: boolean;

  @ApiPropertyOptional({
    description: 'Include recommendations',
    example: true
  })
  @IsOptional()
  @IsBoolean()
  includeRecommendations?: boolean;
}

export class ExportReportDto {
  @ApiProperty({
    description: 'Report type to export',
    example: 'revenue',
    enum: ['revenue', 'collections', 'budget', 'comprehensive']
  })
  @IsString()
  @IsNotEmpty()
  reportType: string;

  @ApiProperty({
    description: 'Report filters',
    type: ReportFilterDto
  })
  @ValidateNested()
  @Type(() => ReportFilterDto)
  filter: ReportFilterDto;

  @ApiProperty({
    description: 'Export options',
    type: ExportOptionsDto
  })
  @ValidateNested()
  @Type(() => ExportOptionsDto)
  options: ExportOptionsDto;
}