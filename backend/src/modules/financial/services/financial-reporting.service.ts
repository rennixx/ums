import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { 
  AlertType, 
  AlertSeverity, 
  FinancialStatus, 
  TrendDirection 
} from '../dto/financial-reporting.dto';

// Interfaces for Financial Reporting
interface DateRange {
  startDate: Date;
  endDate: Date;
}

interface ReportFilter {
  dateRange?: DateRange;
  department?: string;
  program?: string;
  studentLevel?: string;
  paymentMethod?: string;
  status?: string;
  academicYear?: string;
  granularity?: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
}

interface RevenueMetrics {
  totalRevenue: number;
  tuitionRevenue: number;
  feeRevenue: number;
  auxillaryRevenue: number;
  growthRate: number;
  projectedRevenue: number;
  outstandingReceivables: number;
  collectionRate: number;
}

interface PaymentTrends {
  period: string;
  totalPayments: number;
  averagePaymentAmount: number;
  paymentCount: number;
  successRate: number;
  failureRate: number;
  refundAmount: number;
  disputeAmount: number;
  netPayments: number;
}

interface CollectionMetrics {
  totalOutstanding: number;
  currentDue: number;
  pastDue30: number;
  pastDue60: number;
  pastDue90: number;
  pastDue120Plus: number;
  collectionRate: number;
  averageDaysToCollect: number;
  writeOffAmount: number;
}

interface StudentFinancialProfile {
  studentId: string;
  studentName: string;
  academicLevel: string;
  program: string;
  totalCharges: number;
  totalPayments: number;
  outstandingBalance: number;
  financialAidAmount: number;
  paymentPlanAmount: number;
  lastPaymentDate: Date;
  paymentHistory: PaymentRecord[];
  riskScore: number;
}

interface PaymentRecord {
  date: Date;
  amount: number;
  method: string;
  description: string;
  status: string;
}

interface DepartmentFinancials {
  departmentId: string;
  departmentName: string;
  revenue: number;
  expenses: number;
  netIncome: number;
  budgetVariance: number;
  enrollmentCount: number;
  revenuePerStudent: number;
}

interface FinancialForecast {
  period: string;
  projectedRevenue: number;
  projectedExpenses: number;
  projectedNetIncome: number;
  confidenceLevel: number;
  keyAssumptions: string[];
  riskFactors: string[];
}

interface BudgetAnalysis {
  categoryId: string;
  categoryName: string;
  budgetedAmount: number;
  actualAmount: number;
  variance: number;
  variancePercentage: number;
  forecastAmount: number;
  utilizationRate: number;
}

interface FinancialRatio {
  name: string;
  value: number;
  benchmark: number;
  status: FinancialStatus;
  trend: TrendDirection;
  description: string;
}

interface CashFlowAnalysis {
  period: string;
  cashInflows: number;
  cashOutflows: number;
  netCashFlow: number;
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  endingCashBalance: number;
}

interface FinancialAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  affectedAmount: number;
  department?: string;
  recommendedAction: string;
  createdAt: Date;
  resolvedAt?: Date;
}

interface DashboardMetrics {
  totalRevenue: number;
  totalStudents: number;
  averageRevenuePerStudent: number;
  collectionRate: number;
  outstandingReceivables: number;
  cashFlow: number;
  budgetVariance: number;
  financialAidDistributed: number;
  recentPayments: PaymentRecord[];
  alerts: FinancialAlert[];
}

interface ExportOptions {
  format: 'xlsx' | 'csv' | 'pdf';
  includeCharts: boolean;
  detailLevel: 'summary' | 'detailed' | 'full';
  sections: string[];
}

@Injectable()
export class FinancialReportingService {
  
  // Revenue Analytics
  async getRevenueAnalytics(filter: ReportFilter): Promise<{
    overview: RevenueMetrics;
    trends: PaymentTrends[];
    breakdown: Record<string, number>;
    comparisons: Record<string, any>;
  }> {
    try {
      const overview = await this.calculateRevenueMetrics(filter);
      const trends = await this.getRevenueTrends(filter);
      const breakdown = await this.getRevenueBreakdown(filter);
      const comparisons = await this.getRevenueComparisons(filter);

      return {
        overview,
        trends,
        breakdown,
        comparisons
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate revenue analytics: ${error.message}`);
    }
  }

  async getPaymentTrends(filter: ReportFilter): Promise<PaymentTrends[]> {
    try {
      const trends: PaymentTrends[] = [];
      const dateRange = filter.dateRange || this.getDefaultDateRange();
      
      // Generate mock payment trends data
      const periods = this.generatePeriods(dateRange, filter.granularity || 'monthly');
      
      for (const period of periods) {
        const trend: PaymentTrends = {
          period: period.label,
          totalPayments: this.generateRandomValue(50000, 150000),
          averagePaymentAmount: this.generateRandomValue(800, 1500),
          paymentCount: this.generateRandomValue(100, 300),
          successRate: this.generateRandomValue(92, 98),
          failureRate: this.generateRandomValue(2, 8),
          refundAmount: this.generateRandomValue(1000, 5000),
          disputeAmount: this.generateRandomValue(500, 2000),
          netPayments: 0
        };
        
        trend.netPayments = trend.totalPayments - trend.refundAmount - trend.disputeAmount;
        trends.push(trend);
      }

      return trends;
    } catch (error) {
      throw new BadRequestException(`Failed to get payment trends: ${error.message}`);
    }
  }

  async getCollectionsReport(filter: ReportFilter): Promise<{
    metrics: CollectionMetrics;
    agingReport: Record<string, number>;
    departmentBreakdown: DepartmentFinancials[];
    riskAnalysis: StudentFinancialProfile[];
  }> {
    try {
      const metrics = await this.calculateCollectionMetrics(filter);
      const agingReport = await this.generateAgingReport(filter);
      const departmentBreakdown = await this.getDepartmentFinancials(filter);
      const riskAnalysis = await this.getHighRiskStudents(filter);

      return {
        metrics,
        agingReport,
        departmentBreakdown,
        riskAnalysis
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate collections report: ${error.message}`);
    }
  }

  async getStudentFinancialAnalysis(filter: ReportFilter): Promise<{
    profiles: StudentFinancialProfile[];
    demographics: Record<string, any>;
    paymentPatterns: Record<string, any>;
    financialAidImpact: Record<string, any>;
  }> {
    try {
      const profiles = await this.getStudentFinancialProfiles(filter);
      const demographics = await this.analyzeStudentDemographics(profiles);
      const paymentPatterns = await this.analyzePaymentPatterns(profiles);
      const financialAidImpact = await this.analyzeFinancialAidImpact(filter);

      return {
        profiles,
        demographics,
        paymentPatterns,
        financialAidImpact
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate student financial analysis: ${error.message}`);
    }
  }

  async getBudgetAnalysis(filter: ReportFilter): Promise<{
    summary: BudgetAnalysis[];
    variances: Record<string, any>;
    forecasts: FinancialForecast[];
    recommendations: string[];
  }> {
    try {
      const summary = await this.calculateBudgetAnalysis(filter);
      const variances = await this.analyzeBudgetVariances(summary);
      const forecasts = await this.generateFinancialForecasts(filter);
      const recommendations = await this.generateBudgetRecommendations(summary, variances);

      return {
        summary,
        variances,
        forecasts,
        recommendations
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate budget analysis: ${error.message}`);
    }
  }

  async getFinancialRatios(filter: ReportFilter): Promise<{
    ratios: FinancialRatio[];
    trends: Record<string, any>;
    benchmarks: Record<string, any>;
    analysis: string[];
  }> {
    try {
      const ratios = await this.calculateFinancialRatios(filter);
      const trends = await this.analyzeRatioTrends(ratios, filter);
      const benchmarks = await this.getBenchmarkComparisons(ratios);
      const analysis = await this.generateRatioAnalysis(ratios, trends);

      return {
        ratios,
        trends,
        benchmarks,
        analysis
      };
    } catch (error) {
      throw new BadRequestException(`Failed to calculate financial ratios: ${error.message}`);
    }
  }

  async getCashFlowAnalysis(filter: ReportFilter): Promise<{
    cashFlows: CashFlowAnalysis[];
    projections: CashFlowAnalysis[];
    analysis: Record<string, any>;
    recommendations: string[];
  }> {
    try {
      const cashFlows = await this.calculateCashFlows(filter);
      const projections = await this.projectCashFlows(filter);
      const analysis = await this.analyzeCashFlowPatterns(cashFlows);
      const recommendations = await this.generateCashFlowRecommendations(cashFlows, analysis);

      return {
        cashFlows,
        projections,
        analysis,
        recommendations
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate cash flow analysis: ${error.message}`);
    }
  }

  async getDashboardMetrics(filter?: ReportFilter): Promise<DashboardMetrics> {
    try {
      const revenueMetrics = await this.calculateRevenueMetrics(filter);
      const collectionMetrics = await this.calculateCollectionMetrics(filter);
      const recentPayments = await this.getRecentPayments(10);
      const alerts = await this.getActiveAlerts();

      return {
        totalRevenue: revenueMetrics.totalRevenue,
        totalStudents: 1500, // Mock value
        averageRevenuePerStudent: revenueMetrics.totalRevenue / 1500,
        collectionRate: collectionMetrics.collectionRate,
        outstandingReceivables: revenueMetrics.outstandingReceivables,
        cashFlow: 45000, // Mock value
        budgetVariance: -2.5, // Mock value
        financialAidDistributed: 750000, // Mock value
        recentPayments,
        alerts
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get dashboard metrics: ${error.message}`);
    }
  }

  async getFinancialAlerts(filter?: ReportFilter): Promise<FinancialAlert[]> {
    try {
      return await this.getActiveAlerts(filter);
    } catch (error) {
      throw new BadRequestException(`Failed to get financial alerts: ${error.message}`);
    }
  }

  async generateComprehensiveReport(filter: ReportFilter): Promise<{
    summary: Record<string, any>;
    revenue: any;
    collections: any;
    budget: any;
    cashFlow: any;
    recommendations: string[];
  }> {
    try {
      const [revenue, collections, budget, cashFlow] = await Promise.all([
        this.getRevenueAnalytics(filter),
        this.getCollectionsReport(filter),
        this.getBudgetAnalysis(filter),
        this.getCashFlowAnalysis(filter)
      ]);

      const summary = this.generateExecutiveSummary(revenue, collections, budget, cashFlow);
      const recommendations = this.generateComprehensiveRecommendations(revenue, collections, budget, cashFlow);

      return {
        summary,
        revenue,
        collections,
        budget,
        cashFlow,
        recommendations
      };
    } catch (error) {
      throw new BadRequestException(`Failed to generate comprehensive report: ${error.message}`);
    }
  }

  async exportReport(reportType: string, filter: ReportFilter, options: ExportOptions): Promise<{
    filename: string;
    downloadUrl: string;
    size: number;
  }> {
    try {
      let reportData: any;

      switch (reportType) {
        case 'revenue':
          reportData = await this.getRevenueAnalytics(filter);
          break;
        case 'collections':
          reportData = await this.getCollectionsReport(filter);
          break;
        case 'budget':
          reportData = await this.getBudgetAnalysis(filter);
          break;
        case 'comprehensive':
          reportData = await this.generateComprehensiveReport(filter);
          break;
        default:
          throw new BadRequestException('Invalid report type');
      }

      const filename = this.generateExportFilename(reportType, filter, options);
      const filePath = await this.createExportFile(reportData, options, filename);
      
      return {
        filename,
        downloadUrl: `/api/reports/download/${filename}`,
        size: await this.getFileSize(filePath)
      };
    } catch (error) {
      throw new BadRequestException(`Failed to export report: ${error.message}`);
    }
  }

  // Private helper methods
  private async calculateRevenueMetrics(filter?: ReportFilter): Promise<RevenueMetrics> {
    // Mock implementation
    return {
      totalRevenue: 2150000,
      tuitionRevenue: 1800000,
      feeRevenue: 275000,
      auxillaryRevenue: 75000,
      growthRate: 5.2,
      projectedRevenue: 2260000,
      outstandingReceivables: 145000,
      collectionRate: 94.5
    };
  }

  private async getRevenueTrends(filter?: ReportFilter): Promise<PaymentTrends[]> {
    // Mock implementation
    return [
      {
        period: '2025-01',
        totalPayments: 180000,
        averagePaymentAmount: 1200,
        paymentCount: 150,
        successRate: 96.5,
        failureRate: 3.5,
        refundAmount: 2500,
        disputeAmount: 800,
        netPayments: 176700
      }
    ];
  }

  private async getRevenueBreakdown(filter?: ReportFilter): Promise<Record<string, number>> {
    return {
      'Undergraduate Tuition': 1200000,
      'Graduate Tuition': 600000,
      'Technology Fee': 85000,
      'Lab Fees': 45000,
      'Library Fee': 25000,
      'Student Activities': 30000,
      'Parking': 15000,
      'Housing': 150000
    };
  }

  private async getRevenueComparisons(filter?: ReportFilter): Promise<Record<string, any>> {
    return {
      yearOverYear: {
        current: 2150000,
        previous: 2040000,
        change: 5.4,
        changeAmount: 110000
      },
      budget: {
        budgeted: 2100000,
        actual: 2150000,
        variance: 2.4,
        varianceAmount: 50000
      }
    };
  }

  private async calculateCollectionMetrics(filter?: ReportFilter): Promise<CollectionMetrics> {
    return {
      totalOutstanding: 145000,
      currentDue: 85000,
      pastDue30: 35000,
      pastDue60: 15000,
      pastDue90: 8000,
      pastDue120Plus: 2000,
      collectionRate: 94.5,
      averageDaysToCollect: 28,
      writeOffAmount: 5000
    };
  }

  private async generateAgingReport(filter?: ReportFilter): Promise<Record<string, number>> {
    return {
      'Current (0-30 days)': 85000,
      'Past Due 31-60 days': 35000,
      'Past Due 61-90 days': 15000,
      'Past Due 91-120 days': 8000,
      'Past Due 120+ days': 2000
    };
  }

  private async getDepartmentFinancials(filter?: ReportFilter): Promise<DepartmentFinancials[]> {
    return [
      {
        departmentId: 'dept_001',
        departmentName: 'Computer Science',
        revenue: 450000,
        expenses: 380000,
        netIncome: 70000,
        budgetVariance: 5.2,
        enrollmentCount: 320,
        revenuePerStudent: 1406.25
      },
      {
        departmentId: 'dept_002',
        departmentName: 'Business Administration',
        revenue: 380000,
        expenses: 290000,
        netIncome: 90000,
        budgetVariance: 2.8,
        enrollmentCount: 280,
        revenuePerStudent: 1357.14
      }
    ];
  }

  private async getHighRiskStudents(filter?: ReportFilter): Promise<StudentFinancialProfile[]> {
    return [
      {
        studentId: 'stu_001',
        studentName: 'John Doe',
        academicLevel: 'Senior',
        program: 'Computer Science',
        totalCharges: 15000,
        totalPayments: 12000,
        outstandingBalance: 3000,
        financialAidAmount: 5000,
        paymentPlanAmount: 0,
        lastPaymentDate: new Date('2025-08-15'),
        paymentHistory: [],
        riskScore: 75
      }
    ];
  }

  private async getStudentFinancialProfiles(filter?: ReportFilter): Promise<StudentFinancialProfile[]> {
    // Mock implementation returning sample profiles
    return [];
  }

  private async analyzeStudentDemographics(profiles: StudentFinancialProfile[]): Promise<Record<string, any>> {
    return {
      byLevel: {
        'Freshman': 25,
        'Sophomore': 22,
        'Junior': 28,
        'Senior': 25
      },
      byProgram: {
        'Computer Science': 30,
        'Business': 25,
        'Engineering': 20,
        'Liberal Arts': 15,
        'Other': 10
      }
    };
  }

  private async analyzePaymentPatterns(profiles: StudentFinancialProfile[]): Promise<Record<string, any>> {
    return {
      averagePaymentAmount: 1250,
      mostCommonPaymentMethod: 'Credit Card',
      paymentFrequency: 'Monthly',
      onTimePaymentRate: 85.5
    };
  }

  private async analyzeFinancialAidImpact(filter?: ReportFilter): Promise<Record<string, any>> {
    return {
      totalAidDistributed: 750000,
      averageAidPerStudent: 2500,
      aidRetentionRate: 92.3,
      impactOnCollections: 'Positive'
    };
  }

  private async calculateBudgetAnalysis(filter?: ReportFilter): Promise<BudgetAnalysis[]> {
    return [
      {
        categoryId: 'cat_001',
        categoryName: 'Instruction',
        budgetedAmount: 1200000,
        actualAmount: 1180000,
        variance: -20000,
        variancePercentage: -1.67,
        forecastAmount: 1190000,
        utilizationRate: 98.33
      }
    ];
  }

  private async analyzeBudgetVariances(analysis: BudgetAnalysis[]): Promise<Record<string, any>> {
    return {
      favorableVariances: 125000,
      unfavorableVariances: -85000,
      netVariance: 40000,
      significantVariances: []
    };
  }

  private async generateFinancialForecasts(filter?: ReportFilter): Promise<FinancialForecast[]> {
    return [
      {
        period: 'Q4 2025',
        projectedRevenue: 550000,
        projectedExpenses: 480000,
        projectedNetIncome: 70000,
        confidenceLevel: 85,
        keyAssumptions: ['Enrollment remains stable', 'No major economic disruption'],
        riskFactors: ['Competition from online programs', 'Economic uncertainty']
      }
    ];
  }

  private async generateBudgetRecommendations(analysis: BudgetAnalysis[], variances: Record<string, any>): Promise<string[]> {
    return [
      'Review spending in categories with significant unfavorable variances',
      'Reallocate budget from underutilized categories',
      'Implement monthly budget monitoring'
    ];
  }

  private async calculateFinancialRatios(filter?: ReportFilter): Promise<FinancialRatio[]> {
    return [
      {
        name: 'Collection Ratio',
        value: 94.5,
        benchmark: 95.0,
        status: FinancialStatus.WARNING,
        trend: TrendDirection.IMPROVING,
        description: 'Percentage of receivables collected'
      }
    ];
  }

  private async analyzeRatioTrends(ratios: FinancialRatio[], filter?: ReportFilter): Promise<Record<string, any>> {
    return {
      improving: ratios.filter(r => r.trend === TrendDirection.IMPROVING).length,
      stable: ratios.filter(r => r.trend === TrendDirection.STABLE).length,
      declining: ratios.filter(r => r.trend === TrendDirection.DECLINING).length
    };
  }

  private async getBenchmarkComparisons(ratios: FinancialRatio[]): Promise<Record<string, any>> {
    return {
      aboveBenchmark: ratios.filter(r => r.value > r.benchmark).length,
      atBenchmark: ratios.filter(r => r.value === r.benchmark).length,
      belowBenchmark: ratios.filter(r => r.value < r.benchmark).length
    };
  }

  private async generateRatioAnalysis(ratios: FinancialRatio[], trends: Record<string, any>): Promise<string[]> {
    return [
      'Collection ratio slightly below benchmark but improving',
      'Overall financial health indicators are positive'
    ];
  }

  private async calculateCashFlows(filter?: ReportFilter): Promise<CashFlowAnalysis[]> {
    return [
      {
        period: 'January 2025',
        cashInflows: 180000,
        cashOutflows: 165000,
        netCashFlow: 15000,
        operatingCashFlow: 18000,
        investingCashFlow: -5000,
        financingCashFlow: 2000,
        endingCashBalance: 85000
      }
    ];
  }

  private async projectCashFlows(filter?: ReportFilter): Promise<CashFlowAnalysis[]> {
    // Return projected cash flows for next 6 months
    return [];
  }

  private async analyzeCashFlowPatterns(cashFlows: CashFlowAnalysis[]): Promise<Record<string, any>> {
    return {
      averageMonthlyInflow: 175000,
      averageMonthlyOutflow: 160000,
      volatility: 'Low',
      seasonality: 'Moderate'
    };
  }

  private async generateCashFlowRecommendations(cashFlows: CashFlowAnalysis[], analysis: Record<string, any>): Promise<string[]> {
    return [
      'Maintain cash reserves for seasonal fluctuations',
      'Consider investment opportunities for excess cash'
    ];
  }

  private async getRecentPayments(limit: number): Promise<PaymentRecord[]> {
    return [
      {
        date: new Date(),
        amount: 1500,
        method: 'Credit Card',
        description: 'Tuition Payment',
        status: 'Completed'
      }
    ];
  }

  private async getActiveAlerts(filter?: ReportFilter): Promise<FinancialAlert[]> {
    return [
      {
        id: 'alert_001',
        type: AlertType.COLLECTION_ISSUE,
        severity: AlertSeverity.MEDIUM,
        title: 'Aging Receivables Increase',
        description: 'Past due receivables increased by 15% this month',
        affectedAmount: 25000,
        department: 'Student Accounts',
        recommendedAction: 'Review collection procedures and contact high-balance accounts',
        createdAt: new Date()
      }
    ];
  }

  private generateExecutiveSummary(revenue: any, collections: any, budget: any, cashFlow: any): Record<string, any> {
    return {
      totalRevenue: revenue.overview.totalRevenue,
      collectionRate: collections.metrics.collectionRate,
      budgetVariance: 2.4,
      cashPosition: 'Strong',
      keyHighlights: [
        'Revenue exceeded budget by 2.4%',
        'Collection rate maintained above 94%',
        'Cash flow remains positive'
      ]
    };
  }

  private generateComprehensiveRecommendations(...reports: any[]): string[] {
    return [
      'Focus on improving collection processes for past due accounts',
      'Consider expanding programs with highest revenue per student',
      'Implement automated payment reminders to reduce late payments',
      'Review budget allocations based on actual spending patterns'
    ];
  }

  private generateExportFilename(reportType: string, filter: ReportFilter, options: ExportOptions): string {
    const timestamp = new Date().toISOString().split('T')[0];
    return `${reportType}_report_${timestamp}.${options.format}`;
  }

  private async createExportFile(data: any, options: ExportOptions, filename: string): Promise<string> {
    // Mock implementation - would create actual file
    return `/tmp/${filename}`;
  }

  private async getFileSize(filePath: string): Promise<number> {
    // Mock implementation
    return 1024 * 50; // 50KB
  }

  private getDefaultDateRange(): DateRange {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - 1);
    
    return { startDate, endDate };
  }

  private generatePeriods(dateRange: DateRange, granularity: string): Array<{ label: string; start: Date; end: Date }> {
    const periods: Array<{ label: string; start: Date; end: Date }> = [];
    const current = new Date(dateRange.startDate);
    
    while (current <= dateRange.endDate) {
      let end: Date;
      let label: string;
      
      switch (granularity) {
        case 'monthly':
          end = new Date(current.getFullYear(), current.getMonth() + 1, 0);
          label = current.toISOString().substring(0, 7);
          break;
        case 'quarterly':
          end = new Date(current.getFullYear(), current.getMonth() + 3, 0);
          label = `Q${Math.floor(current.getMonth() / 3) + 1} ${current.getFullYear()}`;
          break;
        case 'yearly':
          end = new Date(current.getFullYear(), 11, 31);
          label = current.getFullYear().toString();
          break;
        default:
          end = new Date(current);
          end.setDate(end.getDate() + 1);
          label = current.toISOString().split('T')[0];
      }
      
      periods.push({ label, start: new Date(current), end });
      current.setTime(end.getTime() + 1);
    }
    
    return periods;
  }

  private generateRandomValue(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}