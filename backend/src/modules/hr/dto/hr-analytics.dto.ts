import { 
  IsString, 
  IsNotEmpty, 
  IsOptional, 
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
  IsInt,
  ArrayMinSize
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MetricType, TimeRange, ChartType, TrendDirection, RiskLevel } from '../services/hr-analytics.service';

// Base DTOs
export class AnalyticsFilterDto {
  @ApiPropertyOptional({ type: [String], description: 'Department IDs to filter by' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  departments?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Location IDs to filter by' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  locations?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Employment types to filter by' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employmentTypes?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Role IDs to filter by' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  roles?: string[];

  @ApiPropertyOptional({ description: 'Start date for date range filter' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for date range filter' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Include terminated employees in analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeTerminated?: boolean;
}

export class TimeRangeDto {
  @ApiProperty({ enum: TimeRange, description: 'Predefined time range' })
  @IsEnum(TimeRange)
  range: TimeRange;

  @ApiPropertyOptional({ description: 'Custom start date (required if range is CUSTOM)' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Custom end date (required if range is CUSTOM)' })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class DashboardWidgetPositionDto {
  @ApiProperty({ description: 'X position in grid', minimum: 0 })
  @IsNumber()
  @IsInt()
  @Min(0)
  x: number;

  @ApiProperty({ description: 'Y position in grid', minimum: 0 })
  @IsNumber()
  @IsInt()
  @Min(0)
  y: number;

  @ApiProperty({ description: 'Width in grid units', minimum: 1, maximum: 12 })
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(12)
  width: number;

  @ApiProperty({ description: 'Height in grid units', minimum: 1, maximum: 12 })
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(12)
  height: number;
}

export class CreateDashboardWidgetDto {
  @ApiProperty({ description: 'Widget title' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  title: string;

  @ApiProperty({ 
    enum: ['metric', 'chart', 'table', 'alert'],
    description: 'Type of widget'
  })
  @IsEnum(['metric', 'chart', 'table', 'alert'])
  type: 'metric' | 'chart' | 'table' | 'alert';

  @ApiProperty({ 
    type: DashboardWidgetPositionDto,
    description: 'Widget position and size in dashboard grid'
  })
  @ValidateNested()
  @Type(() => DashboardWidgetPositionDto)
  position: DashboardWidgetPositionDto;

  @ApiProperty({ description: 'Widget configuration object' })
  @IsObject()
  config: any;

  @ApiPropertyOptional({ description: 'Refresh rate in minutes', minimum: 1, maximum: 1440 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(1440)
  refreshRate?: number;

  @ApiPropertyOptional({ type: [String], description: 'Required permissions to view widget' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @ApiProperty({ description: 'Whether widget is visible' })
  @IsBoolean()
  isVisible: boolean;
}

export class UpdateDashboardWidgetDto {
  @ApiPropertyOptional({ description: 'Widget title' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  title?: string;

  @ApiPropertyOptional({ 
    type: DashboardWidgetPositionDto,
    description: 'Widget position and size in dashboard grid'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DashboardWidgetPositionDto)
  position?: DashboardWidgetPositionDto;

  @ApiPropertyOptional({ description: 'Widget configuration object' })
  @IsOptional()
  @IsObject()
  config?: any;

  @ApiPropertyOptional({ description: 'Refresh rate in minutes', minimum: 1, maximum: 1440 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(1440)
  refreshRate?: number;

  @ApiPropertyOptional({ type: [String], description: 'Required permissions to view widget' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  permissions?: string[];

  @ApiPropertyOptional({ description: 'Whether widget is visible' })
  @IsOptional()
  @IsBoolean()
  isVisible?: boolean;
}

export class DashboardShareSettingsDto {
  @ApiProperty({ description: 'Whether dashboard is publicly accessible' })
  @IsBoolean()
  isPublic: boolean;

  @ApiProperty({ type: [String], description: 'User IDs with access to dashboard' })
  @IsArray()
  @IsString({ each: true })
  allowedUsers: string[];

  @ApiProperty({ type: [String], description: 'Roles with access to dashboard' })
  @IsArray()
  @IsString({ each: true })
  allowedRoles: string[];
}

export class DashboardRefreshSettingsDto {
  @ApiProperty({ description: 'Whether dashboard auto-refreshes' })
  @IsBoolean()
  autoRefresh: boolean;

  @ApiProperty({ description: 'Auto-refresh interval in minutes', minimum: 1, maximum: 1440 })
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(1440)
  interval: number;
}

export class CreateExecutiveDashboardDto {
  @ApiProperty({ description: 'Dashboard name' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 100)
  name: string;

  @ApiProperty({ description: 'Dashboard description' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 500)
  description: string;

  @ApiProperty({ type: [CreateDashboardWidgetDto], description: 'Dashboard widgets' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDashboardWidgetDto)
  widgets: CreateDashboardWidgetDto[];

  @ApiProperty({ 
    enum: ['grid', 'flex'],
    description: 'Dashboard layout type'
  })
  @IsEnum(['grid', 'flex'])
  layout: 'grid' | 'flex';

  @ApiProperty({ description: 'Whether this is the default dashboard' })
  @IsBoolean()
  isDefault: boolean;

  @ApiProperty({ 
    type: DashboardShareSettingsDto,
    description: 'Dashboard sharing settings'
  })
  @ValidateNested()
  @Type(() => DashboardShareSettingsDto)
  shareSettings: DashboardShareSettingsDto;

  @ApiProperty({ 
    type: DashboardRefreshSettingsDto,
    description: 'Dashboard refresh settings'
  })
  @ValidateNested()
  @Type(() => DashboardRefreshSettingsDto)
  refreshSettings: DashboardRefreshSettingsDto;

  @ApiProperty({ description: 'User ID creating the dashboard' })
  @IsString()
  @IsNotEmpty()
  createdBy: string;
}

export class UpdateExecutiveDashboardDto {
  @ApiPropertyOptional({ description: 'Dashboard name' })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  name?: string;

  @ApiPropertyOptional({ description: 'Dashboard description' })
  @IsOptional()
  @IsString()
  @Length(1, 500)
  description?: string;

  @ApiPropertyOptional({ type: [CreateDashboardWidgetDto], description: 'Dashboard widgets' })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateDashboardWidgetDto)
  widgets?: CreateDashboardWidgetDto[];

  @ApiPropertyOptional({ 
    enum: ['grid', 'flex'],
    description: 'Dashboard layout type'
  })
  @IsOptional()
  @IsEnum(['grid', 'flex'])
  layout?: 'grid' | 'flex';

  @ApiPropertyOptional({ description: 'Whether this is the default dashboard' })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ 
    type: DashboardShareSettingsDto,
    description: 'Dashboard sharing settings'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DashboardShareSettingsDto)
  shareSettings?: DashboardShareSettingsDto;

  @ApiPropertyOptional({ 
    type: DashboardRefreshSettingsDto,
    description: 'Dashboard refresh settings'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => DashboardRefreshSettingsDto)
  refreshSettings?: DashboardRefreshSettingsDto;
}

export class MetricsQueryDto {
  @ApiProperty({ enum: MetricType, description: 'Type of metrics to retrieve' })
  @IsEnum(MetricType)
  metricType: MetricType;

  @ApiPropertyOptional({ 
    type: TimeRangeDto,
    description: 'Time range for metrics'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TimeRangeDto)
  timeRange?: TimeRangeDto;

  @ApiPropertyOptional({ 
    type: AnalyticsFilterDto,
    description: 'Additional filters for metrics'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AnalyticsFilterDto)
  filters?: AnalyticsFilterDto;

  @ApiPropertyOptional({ description: 'Include benchmark data' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeBenchmarks?: boolean;

  @ApiPropertyOptional({ description: 'Include trend analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeTrends?: boolean;
}

export class HeadcountQueryDto {
  @ApiPropertyOptional({ 
    type: AnalyticsFilterDto,
    description: 'Filters for headcount analysis'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AnalyticsFilterDto)
  filters?: AnalyticsFilterDto;

  @ApiPropertyOptional({ description: 'Include demographic breakdown' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeDemographics?: boolean;

  @ApiPropertyOptional({ description: 'Include growth projections' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeProjections?: boolean;

  @ApiPropertyOptional({ description: 'Breakdown by organization level' })
  @IsOptional()
  @IsEnum(['department', 'location', 'role', 'all'])
  breakdown?: 'department' | 'location' | 'role' | 'all';
}

export class TurnoverQueryDto {
  @ApiPropertyOptional({ 
    type: AnalyticsFilterDto,
    description: 'Filters for turnover analysis'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AnalyticsFilterDto)
  filters?: AnalyticsFilterDto;

  @ApiPropertyOptional({ description: 'Include voluntary vs involuntary breakdown' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeVoluntaryBreakdown?: boolean;

  @ApiPropertyOptional({ description: 'Include cost analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeCostAnalysis?: boolean;

  @ApiPropertyOptional({ description: 'Include retention risk analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeRetentionRisk?: boolean;

  @ApiPropertyOptional({ description: 'Include exit reason analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeExitReasons?: boolean;

  @ApiPropertyOptional({ description: 'Risk threshold for retention analysis', minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  riskThreshold?: number;
}

export class PerformanceQueryDto {
  @ApiPropertyOptional({ 
    type: AnalyticsFilterDto,
    description: 'Filters for performance analysis'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AnalyticsFilterDto)
  filters?: AnalyticsFilterDto;

  @ApiPropertyOptional({ description: 'Include goal achievement analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeGoalAnalysis?: boolean;

  @ApiPropertyOptional({ description: 'Include calibration metrics' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeCalibration?: boolean;

  @ApiPropertyOptional({ description: 'Include development tracking' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeDevelopment?: boolean;

  @ApiPropertyOptional({ description: 'Performance rating threshold', minimum: 1, maximum: 5 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  ratingThreshold?: number;
}

export class CompensationQueryDto {
  @ApiPropertyOptional({ 
    type: AnalyticsFilterDto,
    description: 'Filters for compensation analysis'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AnalyticsFilterDto)
  filters?: AnalyticsFilterDto;

  @ApiPropertyOptional({ description: 'Include pay equity analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includePayEquity?: boolean;

  @ApiPropertyOptional({ description: 'Include market benchmarks' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeBenchmarks?: boolean;

  @ApiPropertyOptional({ description: 'Include budget variance analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeBudgetAnalysis?: boolean;

  @ApiPropertyOptional({ description: 'Include merit and bonus analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeIncentiveAnalysis?: boolean;
}

export class PredictiveAnalyticsQueryDto {
  @ApiPropertyOptional({ 
    type: AnalyticsFilterDto,
    description: 'Filters for predictive analysis'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AnalyticsFilterDto)
  filters?: AnalyticsFilterDto;

  @ApiPropertyOptional({ description: 'Include turnover predictions' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeTurnoverPrediction?: boolean;

  @ApiPropertyOptional({ description: 'Include performance predictions' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includePerformancePrediction?: boolean;

  @ApiPropertyOptional({ description: 'Include skill gap analysis' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeSkillGapAnalysis?: boolean;

  @ApiPropertyOptional({ description: 'Include succession readiness' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeSuccessionReadiness?: boolean;

  @ApiPropertyOptional({ description: 'Include workforce forecasting' })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true')
  includeWorkforceForecasting?: boolean;

  @ApiPropertyOptional({ description: 'Prediction horizon in months', minimum: 1, maximum: 60 })
  @IsOptional()
  @IsNumber()
  @IsInt()
  @Min(1)
  @Max(60)
  forecastMonths?: number;

  @ApiPropertyOptional({ description: 'Confidence level for predictions', minimum: 50, maximum: 99 })
  @IsOptional()
  @IsNumber()
  @Min(50)
  @Max(99)
  confidenceLevel?: number;
}

export class GenerateReportDto {
  @ApiProperty({ description: 'Report title' })
  @IsString()
  @IsNotEmpty()
  @Length(1, 200)
  title: string;

  @ApiProperty({ 
    enum: ['executive', 'departmental', 'compliance', 'custom'],
    description: 'Type of report to generate'
  })
  @IsEnum(['executive', 'departmental', 'compliance', 'custom'])
  reportType: 'executive' | 'departmental' | 'compliance' | 'custom';

  @ApiProperty({ description: 'Report period start date' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'Report period end date' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ 
    type: AnalyticsFilterDto,
    description: 'Filters for report data'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AnalyticsFilterDto)
  filters?: AnalyticsFilterDto;

  @ApiProperty({ type: [String], description: 'Metrics to include in report' })
  @IsArray()
  @ArrayMinSize(1)
  @IsEnum(MetricType, { each: true })
  includedMetrics: MetricType[];

  @ApiPropertyOptional({ 
    enum: ['pdf', 'excel', 'powerpoint'],
    description: 'Output format for the report'
  })
  @IsOptional()
  @IsEnum(['pdf', 'excel', 'powerpoint'])
  format?: 'pdf' | 'excel' | 'powerpoint';

  @ApiPropertyOptional({ description: 'Include executive summary' })
  @IsOptional()
  @IsBoolean()
  includeExecutiveSummary?: boolean;

  @ApiPropertyOptional({ description: 'Include detailed charts and graphs' })
  @IsOptional()
  @IsBoolean()
  includeCharts?: boolean;

  @ApiPropertyOptional({ description: 'Include recommendations section' })
  @IsOptional()
  @IsBoolean()
  includeRecommendations?: boolean;

  @ApiProperty({ description: 'User ID generating the report' })
  @IsString()
  @IsNotEmpty()
  generatedBy: string;

  @ApiPropertyOptional({ type: [String], description: 'Email addresses for report distribution' })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  distributionList?: string[];
}

export class ExportDataDto {
  @ApiProperty({ 
    enum: ['headcount', 'turnover', 'performance', 'compensation', 'all'],
    description: 'Type of data to export'
  })
  @IsEnum(['headcount', 'turnover', 'performance', 'compensation', 'all'])
  dataType: 'headcount' | 'turnover' | 'performance' | 'compensation' | 'all';

  @ApiProperty({ 
    enum: ['csv', 'excel', 'json'],
    description: 'Export format'
  })
  @IsEnum(['csv', 'excel', 'json'])
  format: 'csv' | 'excel' | 'json';

  @ApiPropertyOptional({ 
    type: AnalyticsFilterDto,
    description: 'Filters for exported data'
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => AnalyticsFilterDto)
  filters?: AnalyticsFilterDto;

  @ApiPropertyOptional({ description: 'Include raw data' })
  @IsOptional()
  @IsBoolean()
  includeRawData?: boolean;

  @ApiPropertyOptional({ description: 'Include aggregated metrics' })
  @IsOptional()
  @IsBoolean()
  includeAggregatedData?: boolean;

  @ApiPropertyOptional({ description: 'Include metadata and definitions' })
  @IsOptional()
  @IsBoolean()
  includeMetadata?: boolean;
}

// Response DTOs
export class MetricValueResponseDto {
  @ApiProperty({ description: 'Current metric value' })
  value: number;

  @ApiPropertyOptional({ description: 'Previous period value for comparison' })
  previousValue?: number;

  @ApiPropertyOptional({ description: 'Absolute change from previous period' })
  change?: number;

  @ApiPropertyOptional({ description: 'Percentage change from previous period' })
  changePercent?: number;

  @ApiProperty({ enum: TrendDirection, description: 'Trend direction' })
  trend: TrendDirection;

  @ApiPropertyOptional({ description: 'Unit of measurement' })
  unit?: string;

  @ApiPropertyOptional({ description: 'Target value for this metric' })
  target?: number;

  @ApiPropertyOptional({ description: 'Industry benchmark value' })
  benchmark?: number;

  @ApiPropertyOptional({ enum: RiskLevel, description: 'Risk level assessment' })
  riskLevel?: RiskLevel;
}

export class ChartDataPointResponseDto {
  @ApiProperty({ description: 'Data point label' })
  label: string;

  @ApiProperty({ description: 'Data point value' })
  value: number;

  @ApiPropertyOptional({ description: 'Date associated with data point' })
  date?: Date;

  @ApiPropertyOptional({ description: 'Category classification' })
  category?: string;

  @ApiPropertyOptional({ description: 'Additional metadata' })
  metadata?: any;
}

export class ChartDataResponseDto {
  @ApiProperty({ description: 'Chart identifier' })
  id: string;

  @ApiProperty({ description: 'Chart title' })
  title: string;

  @ApiProperty({ enum: ChartType, description: 'Chart visualization type' })
  type: ChartType;

  @ApiProperty({ type: [ChartDataPointResponseDto], description: 'Chart data points' })
  data: ChartDataPointResponseDto[];

  @ApiPropertyOptional({ type: [String], description: 'Chart labels' })
  labels?: string[];

  @ApiPropertyOptional({ type: [String], description: 'Color scheme for chart' })
  colors?: string[];

  @ApiPropertyOptional({ description: 'Chart description' })
  description?: string;

  @ApiPropertyOptional({ type: [String], description: 'Key insights from chart data' })
  insights?: string[];
}

export class HeadcountMetricsResponseDto {
  @ApiProperty({ type: MetricValueResponseDto, description: 'Total headcount metrics' })
  total: MetricValueResponseDto;

  @ApiProperty({ type: MetricValueResponseDto, description: 'New hires metrics' })
  newHires: MetricValueResponseDto;

  @ApiProperty({ type: MetricValueResponseDto, description: 'Terminations metrics' })
  terminations: MetricValueResponseDto;

  @ApiProperty({ type: MetricValueResponseDto, description: 'Net change metrics' })
  netChange: MetricValueResponseDto;

  @ApiProperty({ type: ChartDataResponseDto, description: 'Headcount growth trend chart' })
  growthTrend: ChartDataResponseDto;

  @ApiPropertyOptional({ description: 'Department breakdown metrics' })
  byDepartment?: any[];

  @ApiPropertyOptional({ description: 'Location breakdown metrics' })
  byLocation?: any[];

  @ApiPropertyOptional({ description: 'Employment type breakdown metrics' })
  byEmploymentType?: any[];

  @ApiPropertyOptional({ description: 'Demographics analysis' })
  demographics?: any;
}

export class TurnoverAnalyticsResponseDto {
  @ApiProperty({ type: MetricValueResponseDto, description: 'Overall turnover rate' })
  overallRate: MetricValueResponseDto;

  @ApiProperty({ type: MetricValueResponseDto, description: 'Voluntary turnover rate' })
  voluntaryRate: MetricValueResponseDto;

  @ApiProperty({ type: MetricValueResponseDto, description: 'Involuntary turnover rate' })
  involuntaryRate: MetricValueResponseDto;

  @ApiProperty({ type: ChartDataResponseDto, description: 'Exit reasons breakdown' })
  exitReasons: ChartDataResponseDto;

  @ApiProperty({ type: ChartDataResponseDto, description: 'Turnover trends over time' })
  trends: ChartDataResponseDto;

  @ApiPropertyOptional({ description: 'Department turnover breakdown' })
  byDepartment?: any[];

  @ApiPropertyOptional({ description: 'High-risk employees for retention' })
  retentionRisk?: any[];

  @ApiPropertyOptional({ description: 'Cost analysis of turnover' })
  costOfTurnover?: any;
}

export class PerformanceAnalyticsResponseDto {
  @ApiProperty({ type: MetricValueResponseDto, description: 'Overall performance rating' })
  overallRating: MetricValueResponseDto;

  @ApiProperty({ type: ChartDataResponseDto, description: 'Performance rating distribution' })
  ratingDistribution: ChartDataResponseDto;

  @ApiProperty({ type: ChartDataResponseDto, description: 'Performance trends over time' })
  performanceTrends: ChartDataResponseDto;

  @ApiPropertyOptional({ description: 'Goal achievement metrics' })
  goalAchievement?: any;

  @ApiPropertyOptional({ description: 'Department performance breakdown' })
  byDepartment?: any[];

  @ApiPropertyOptional({ description: 'Top performing employees' })
  topPerformers?: any[];

  @ApiPropertyOptional({ description: 'Employees needing improvement' })
  improvementNeeded?: any[];

  @ApiPropertyOptional({ description: 'Performance calibration metrics' })
  calibrationMetrics?: any;

  @ApiPropertyOptional({ description: 'Development tracking metrics' })
  developmentTracking?: any;
}

export class CompensationAnalyticsResponseDto {
  @ApiProperty({ type: MetricValueResponseDto, description: 'Total payroll costs' })
  payrollCosts: MetricValueResponseDto;

  @ApiProperty({ type: MetricValueResponseDto, description: 'Average salary metrics' })
  avgSalary: MetricValueResponseDto;

  @ApiProperty({ type: ChartDataResponseDto, description: 'Salary trends over time' })
  salaryTrends: ChartDataResponseDto;

  @ApiProperty({ type: ChartDataResponseDto, description: 'Pay distribution analysis' })
  payDistribution: ChartDataResponseDto;

  @ApiPropertyOptional({ description: 'Pay equity analysis' })
  payEquity?: any;

  @ApiPropertyOptional({ description: 'Compensation benchmarks' })
  compensationBenchmarks?: any[];

  @ApiPropertyOptional({ description: 'Budget variance analysis' })
  budgetVariance?: any;

  @ApiPropertyOptional({ description: 'Merit increase metrics' })
  meritIncreases?: any;

  @ApiPropertyOptional({ description: 'Bonus analytics' })
  bonusAnalytics?: any;
}

export class PredictiveAnalyticsResponseDto {
  @ApiPropertyOptional({ description: 'Turnover prediction analysis' })
  turnoverPrediction?: any;

  @ApiPropertyOptional({ description: 'Performance prediction analysis' })
  performancePrediction?: any;

  @ApiPropertyOptional({ description: 'Skill gap analysis' })
  skillGapAnalysis?: any;

  @ApiPropertyOptional({ description: 'Succession readiness assessment' })
  successionReadiness?: any;

  @ApiPropertyOptional({ description: 'Workforce forecasting' })
  workforceForecasting?: any;

  @ApiPropertyOptional({ description: 'Risk indicators' })
  riskIndicators?: any[];
}

export class DashboardResponseDto {
  @ApiProperty({ description: 'Dashboard ID' })
  id: string;

  @ApiProperty({ description: 'Dashboard name' })
  name: string;

  @ApiProperty({ description: 'Dashboard description' })
  description: string;

  @ApiProperty({ description: 'Dashboard layout type' })
  layout: string;

  @ApiProperty({ description: 'Whether this is the default dashboard' })
  isDefault: boolean;

  @ApiProperty({ description: 'Dashboard widgets' })
  widgets: any[];

  @ApiProperty({ description: 'Dashboard sharing settings' })
  shareSettings: any;

  @ApiProperty({ description: 'Dashboard refresh settings' })
  refreshSettings: any;

  @ApiProperty({ description: 'Dashboard creation date' })
  createdAt: Date;

  @ApiProperty({ description: 'Dashboard last update date' })
  updatedAt: Date;
}

export class SystemStatsResponseDto {
  @ApiProperty({ description: 'Total number of dashboards' })
  totalDashboards: number;

  @ApiProperty({ description: 'Total number of widgets' })
  totalWidgets: number;

  @ApiProperty({ description: 'Number of active users' })
  activeUsers: number;

  @ApiProperty({ description: 'Total data points processed' })
  dataPoints: number;

  @ApiProperty({ description: 'System health status' })
  systemHealth: string;

  @ApiProperty({ description: 'Last system update timestamp' })
  lastUpdated: Date;

  @ApiProperty({ description: 'System performance metrics' })
  performance: {
    avgResponseTime: number;
    dataFreshness: string;
    systemUptime: string;
  };
}