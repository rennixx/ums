import { IsString, IsNumber, IsArray, IsOptional, IsEnum, IsDate, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GradeDistributionDto {
  @ApiProperty()
  @IsString()
  grade: string;

  @ApiProperty()
  @IsNumber()
  count: number;

  @ApiProperty()
  @IsNumber()
  percentage: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  gpaPoints?: number;
}

export class TrendAnalysisDto {
  @ApiProperty({ enum: ['IMPROVING', 'DECLINING', 'STABLE'] })
  @IsEnum(['IMPROVING', 'DECLINING', 'STABLE'])
  trend: 'IMPROVING' | 'DECLINING' | 'STABLE';

  @ApiProperty()
  @IsNumber()
  trendPercentage: number;

  @ApiProperty()
  @IsNumber()
  recentPerformance: number;
}

export class ProgressDataDto {
  @ApiProperty()
  @IsString()
  assessmentId: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNumber()
  score: number;

  @ApiProperty()
  @IsDate()
  date: Date;

  @ApiProperty()
  @IsNumber()
  cumulativeGrade: number;
}

export class StudentProgressDto {
  @ApiProperty()
  @IsString()
  studentId: string;

  @ApiProperty()
  @IsString()
  courseId: string;

  @ApiProperty()
  @IsNumber()
  currentGrade: number;

  @ApiProperty()
  @IsString()
  currentLetterGrade: string;

  @ApiProperty()
  @IsNumber()
  gpa: number;

  @ApiProperty()
  @IsNumber()
  assessmentsCompleted: number;

  @ApiProperty()
  @IsNumber()
  assessmentsTotal: number;

  @ApiProperty({ type: [ProgressDataDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProgressDataDto)
  progression: ProgressDataDto[];

  @ApiProperty({ type: TrendAnalysisDto })
  @ValidateNested()
  @Type(() => TrendAnalysisDto)
  trendAnalysis: TrendAnalysisDto;
}

export class PredictionFactorDto {
  @ApiProperty()
  @IsString()
  factor: string;

  @ApiProperty()
  @IsNumber()
  impact: number;

  @ApiProperty()
  @IsString()
  description: string;
}

export class GradePredictionDto {
  @ApiProperty()
  @IsString()
  studentId: string;

  @ApiProperty()
  @IsNumber()
  currentGrade: number;

  @ApiProperty()
  @IsNumber()
  predictedFinalGrade: number;

  @ApiProperty()
  @IsNumber()
  confidence: number;

  @ApiProperty({ type: [PredictionFactorDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PredictionFactorDto)
  factors: PredictionFactorDto[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  recommendations: string[];
}

export class GPAStatisticsDto {
  @ApiProperty()
  @IsNumber()
  averageGPA: number;

  @ApiProperty()
  @IsNumber()
  medianGPA: number;

  @ApiProperty()
  @IsArray()
  gpaDistribution: Array<{
    range: string;
    count: number;
  }>;
}

export class CourseStatisticsDto {
  @ApiProperty()
  @IsString()
  courseId: string;

  @ApiProperty()
  @IsString()
  courseName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sectionId?: string;

  @ApiProperty()
  @IsNumber()
  enrollmentCount: number;

  @ApiProperty({ type: [GradeDistributionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GradeDistributionDto)
  gradeDistribution: GradeDistributionDto[];

  @ApiProperty()
  @IsNumber()
  averageGrade: number;

  @ApiProperty()
  @IsNumber()
  medianGrade: number;

  @ApiProperty()
  @IsNumber()
  standardDeviation: number;

  @ApiProperty()
  @IsNumber()
  passingRate: number;

  @ApiProperty()
  @IsNumber()
  highPerformers: number;

  @ApiProperty()
  @IsNumber()
  atRiskStudents: number;

  @ApiProperty({ type: GPAStatisticsDto })
  @ValidateNested()
  @Type(() => GPAStatisticsDto)
  gpaStats: GPAStatisticsDto;
}

export class SuggestedCurveDto {
  @ApiProperty({ enum: ['LINEAR', 'SQUARE_ROOT', 'BELL_CURVE', 'CUSTOM'] })
  @IsEnum(['LINEAR', 'SQUARE_ROOT', 'BELL_CURVE', 'CUSTOM'])
  type: 'LINEAR' | 'SQUARE_ROOT' | 'BELL_CURVE' | 'CUSTOM';

  @ApiProperty()
  @IsNumber()
  adjustment: number;

  @ApiProperty()
  @IsString()
  description: string;
}

export class CurveImpactDto {
  @ApiProperty()
  @IsNumber()
  studentsHelped: number;

  @ApiProperty()
  @IsNumber()
  studentsHurt: number;

  @ApiProperty()
  @IsNumber()
  averageChange: number;
}

export class CurveAnalysisDto {
  @ApiProperty({ type: [GradeDistributionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GradeDistributionDto)
  currentDistribution: GradeDistributionDto[];

  @ApiProperty({ type: SuggestedCurveDto })
  @ValidateNested()
  @Type(() => SuggestedCurveDto)
  suggestedCurve: SuggestedCurveDto;

  @ApiProperty({ type: [GradeDistributionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GradeDistributionDto)
  curvedDistribution: GradeDistributionDto[];

  @ApiProperty({ type: CurveImpactDto })
  @ValidateNested()
  @Type(() => CurveImpactDto)
  impactAnalysis: CurveImpactDto;
}

export class ApplyCurveDto {
  @ApiProperty({ enum: ['LINEAR', 'SQUARE_ROOT', 'BELL_CURVE', 'CUSTOM'] })
  @IsEnum(['LINEAR', 'SQUARE_ROOT', 'BELL_CURVE', 'CUSTOM'])
  type: 'LINEAR' | 'SQUARE_ROOT' | 'BELL_CURVE' | 'CUSTOM';

  @ApiProperty()
  @IsNumber()
  adjustment: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sectionId?: string;

  @ApiProperty()
  @IsString()
  description: string;
}

export class AlertDto {
  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsString()
  message: string;

  @ApiProperty({ enum: ['HIGH', 'MEDIUM', 'LOW'] })
  @IsEnum(['HIGH', 'MEDIUM', 'LOW'])
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
}

export class DashboardOverviewDto {
  @ApiProperty()
  @IsNumber()
  totalStudents: number;

  @ApiProperty()
  @IsNumber()
  totalCourses: number;

  @ApiProperty()
  @IsNumber()
  averageClassGPA: number;

  @ApiProperty()
  @IsNumber()
  atRiskStudents: number;
}

export class TrendDataDto {
  @ApiProperty()
  @IsArray()
  gradeTrends: any[];

  @ApiProperty()
  @IsArray()
  performanceChanges: any[];
}

export class AnalyticsDashboardDto {
  @ApiProperty({ type: DashboardOverviewDto })
  @ValidateNested()
  @Type(() => DashboardOverviewDto)
  overview: DashboardOverviewDto;

  @ApiProperty({ type: [CourseStatisticsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CourseStatisticsDto)
  courseStatistics: CourseStatisticsDto[];

  @ApiProperty({ type: [GradeDistributionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GradeDistributionDto)
  gradeDistribution: GradeDistributionDto[];

  @ApiProperty({ type: TrendDataDto })
  @ValidateNested()
  @Type(() => TrendDataDto)
  trendAnalysis: TrendDataDto;

  @ApiProperty({ type: [AlertDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AlertDto)
  alerts: AlertDto[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  recommendations: string[];
}

export class ClassPerformanceMetricsDto {
  @ApiProperty()
  @IsNumber()
  participationRate: number;

  @ApiProperty()
  @IsNumber()
  assignmentCompletionRate: number;

  @ApiProperty()
  @IsString()
  averageSubmissionTime: string;
}

export class GradeTrendsDto {
  @ApiProperty()
  @IsString()
  courseId: string;

  @ApiProperty()
  @IsString()
  period: string;

  @ApiProperty()
  @IsString()
  overallTrend: string;

  @ApiProperty()
  @IsNumber()
  averageImprovement: number;

  @ApiProperty()
  @IsArray()
  studentTrends: any[];

  @ApiProperty()
  @IsArray()
  assessmentTrends: any[];

  @ApiProperty({ type: ClassPerformanceMetricsDto })
  @ValidateNested()
  @Type(() => ClassPerformanceMetricsDto)
  classPerformanceMetrics: ClassPerformanceMetricsDto;
}

export class PerformanceComparisonDto {
  @ApiProperty({ type: CourseStatisticsDto })
  @ValidateNested()
  @Type(() => CourseStatisticsDto)
  highestPerforming: CourseStatisticsDto;

  @ApiProperty({ type: CourseStatisticsDto })
  @ValidateNested()
  @Type(() => CourseStatisticsDto)
  lowestPerforming: CourseStatisticsDto;

  @ApiProperty({ type: CourseStatisticsDto })
  @ValidateNested()
  @Type(() => CourseStatisticsDto)
  mostConsistent: CourseStatisticsDto;
}

export class ClassComparisonDto {
  @ApiProperty({ type: [CourseStatisticsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CourseStatisticsDto)
  courses: CourseStatisticsDto[];

  @ApiProperty()
  @IsNumber()
  averageGPA: number;

  @ApiProperty()
  @IsNumber()
  totalStudents: number;

  @ApiProperty()
  @IsNumber()
  overallPassingRate: number;

  @ApiProperty({ type: PerformanceComparisonDto })
  @ValidateNested()
  @Type(() => PerformanceComparisonDto)
  performance: PerformanceComparisonDto;
}

export class AlertSummaryDto {
  @ApiProperty()
  @IsNumber()
  totalAlerts: number;

  @ApiProperty()
  @IsNumber()
  highSeverity: number;

  @ApiProperty()
  @IsNumber()
  mediumSeverity: number;

  @ApiProperty()
  @IsNumber()
  lowSeverity: number;
}

export class AlertsResponseDto {
  @ApiProperty({ type: [AlertDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AlertDto)
  alerts: AlertDto[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  recommendations: string[];

  @ApiProperty({ type: AlertSummaryDto })
  @ValidateNested()
  @Type(() => AlertSummaryDto)
  summary: AlertSummaryDto;
}