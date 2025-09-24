import { Injectable, BadRequestException, Logger } from '@nestjs/common';

// Enums
export enum AnalyticsMetric {
  CIRCULATION = 'circulation',
  RESERVATIONS = 'reservations',
  DIGITAL_USAGE = 'digital_usage',
  PATRON_ACTIVITY = 'patron_activity',
  COLLECTION_USAGE = 'collection_usage',
  SPACE_UTILIZATION = 'space_utilization',
  FINE_REVENUE = 'fine_revenue',
  ACQUISITION_RATE = 'acquisition_rate'
}

export enum ReportType {
  DASHBOARD = 'dashboard',
  CIRCULATION_REPORT = 'circulation_report',
  COLLECTION_ANALYSIS = 'collection_analysis',
  PATRON_BEHAVIOR = 'patron_behavior',
  FINANCIAL_SUMMARY = 'financial_summary',
  USAGE_TRENDS = 'usage_trends',
  INVENTORY_STATUS = 'inventory_status',
  PERFORMANCE_METRICS = 'performance_metrics'
}

export enum TimeRange {
  TODAY = 'today',
  WEEK = 'week',
  MONTH = 'month',
  QUARTER = 'quarter',
  YEAR = 'year',
  CUSTOM = 'custom'
}

export enum PatronSegment {
  UNDERGRADUATE = 'undergraduate',
  GRADUATE = 'graduate',
  FACULTY = 'faculty',
  STAFF = 'staff',
  COMMUNITY = 'community',
  VISITING = 'visiting'
}

export enum RecommendationType {
  COLLECTION_DEVELOPMENT = 'collection_development',
  WEEDING_CANDIDATES = 'weeding_candidates',
  HIGH_DEMAND_ITEMS = 'high_demand_items',
  UNDERUSED_RESOURCES = 'underused_resources',
  SPACE_OPTIMIZATION = 'space_optimization',
  PATRON_ENGAGEMENT = 'patron_engagement'
}

// Interfaces
interface AnalyticsQuery {
  metrics: AnalyticsMetric[];
  timeRange: TimeRange;
  startDate?: Date;
  endDate?: Date;
  filters?: AnalyticsFilter;
  granularity: 'hour' | 'day' | 'week' | 'month';
  compareWithPrevious?: boolean;
}

interface AnalyticsFilter {
  patronTypes?: PatronSegment[];
  collections?: string[];
  locations?: string[];
  itemTypes?: string[];
  departments?: string[];
  ageGroups?: string[];
}

interface DashboardData {
  summary: DashboardSummary;
  charts: AnalyticsChart[];
  alerts: AnalyticsAlert[];
  recommendations: AIRecommendation[];
  recentActivity: RecentActivity[];
  kpis: KeyPerformanceIndicator[];
}

interface DashboardSummary {
  totalCirculations: number;
  activePatrons: number;
  collectionSize: number;
  digitalDownloads: number;
  reservationRate: number;
  utilizationRate: number;
  revenue: number;
  visitorCount: number;
}

interface AnalyticsChart {
  id: string;
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'heatmap' | 'gauge';
  title: string;
  description: string;
  metric: AnalyticsMetric;
  data: ChartData;
  timeRange: TimeRange;
  refreshRate: number; // minutes
}

interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string[];
    borderColor?: string;
    fill?: boolean;
  }>;
  metadata?: Record<string, any>;
}

interface AnalyticsAlert {
  id: string;
  type: 'warning' | 'error' | 'info' | 'success';
  title: string;
  message: string;
  metric: AnalyticsMetric;
  threshold: number;
  currentValue: number;
  trend: 'up' | 'down' | 'stable';
  severity: 'low' | 'medium' | 'high' | 'critical';
  actionRequired: boolean;
  createdAt: Date;
}

interface AIRecommendation {
  id: string;
  type: RecommendationType;
  title: string;
  description: string;
  confidence: number; // 0-100
  impact: 'low' | 'medium' | 'high';
  effort: 'low' | 'medium' | 'high';
  priority: number;
  supportingData: Record<string, any>;
  actionItems: string[];
  estimatedBenefit: string;
  createdAt: Date;
}

interface RecentActivity {
  id: string;
  type: 'circulation' | 'reservation' | 'fine_payment' | 'new_patron' | 'inventory_update';
  description: string;
  timestamp: Date;
  patronId?: string;
  itemId?: string;
  amount?: number;
  metadata: Record<string, any>;
}

interface KeyPerformanceIndicator {
  id: string;
  name: string;
  value: number;
  target?: number;
  unit: string;
  trend: {
    direction: 'up' | 'down' | 'stable';
    percentage: number;
    period: string;
  };
  status: 'excellent' | 'good' | 'fair' | 'poor';
  category: 'operational' | 'financial' | 'patron_satisfaction' | 'collection';
}

interface UsagePattern {
  timeSlots: Array<{
    hour: number;
    usage: number;
    capacity: number;
    utilizationRate: number;
  }>;
  weeklyTrends: Array<{
    dayOfWeek: number;
    avgUsage: number;
    peakHour: number;
  }>;
  seasonalTrends: Array<{
    month: number;
    avgUsage: number;
    variance: number;
  }>;
  patronBehavior: PatronUsagePattern[];
}

interface PatronUsagePattern {
  segment: PatronSegment;
  avgSessionDuration: number;
  preferredTimes: number[];
  commonActivities: string[];
  resourcePreferences: string[];
  engagementScore: number;
}

interface CollectionAnalytics {
  totalItems: number;
  circulationRate: number;
  turnoverRate: number;
  acquisitionRate: number;
  weedingCandidates: number;
  topPerformingItems: CollectionItem[];
  underperformingItems: CollectionItem[];
  costPerUse: number;
  roiAnalysis: ROIAnalysis;
  demandForecast: DemandForecast[];
}

interface CollectionItem {
  id: string;
  title: string;
  author: string;
  circulationCount: number;
  reservationCount: number;
  lastCirculated?: Date;
  acquisitionCost: number;
  costPerUse: number;
  demandScore: number;
}

interface ROIAnalysis {
  totalInvestment: number;
  usageValue: number;
  roi: number;
  paybackPeriod: number; // months
  projectedValue: number;
}

interface DemandForecast {
  itemCategory: string;
  currentDemand: number;
  predictedDemand: number;
  confidence: number;
  seasonalFactor: number;
  trendDirection: 'increasing' | 'decreasing' | 'stable';
}

interface FinancialAnalytics {
  revenue: {
    fines: number;
    fees: number;
    printingCopying: number;
    other: number;
    total: number;
  };
  expenses: {
    acquisitions: number;
    processing: number;
    maintenance: number;
    staffing: number;
    utilities: number;
    total: number;
  };
  budget: {
    allocated: number;
    spent: number;
    remaining: number;
    utilizationRate: number;
  };
  trends: FinancialTrend[];
  costAnalysis: CostAnalysis;
}

interface FinancialTrend {
  period: string;
  revenue: number;
  expenses: number;
  netIncome: number;
  budgetVariance: number;
}

interface CostAnalysis {
  costPerPatron: number;
  costPerCirculation: number;
  costPerVisit: number;
  benchmarkComparison: Record<string, number>;
}

interface PatronAnalytics {
  totalPatrons: number;
  activePatrons: number;
  newRegistrations: number;
  segmentBreakdown: Record<PatronSegment, number>;
  engagementMetrics: PatronEngagement;
  satisfactionMetrics: PatronSatisfaction;
  retentionAnalysis: RetentionAnalysis;
  demographicInsights: DemographicInsight[];
}

interface PatronEngagement {
  avgVisitsPerMonth: number;
  avgItemsPerVisit: number;
  digitalEngagementRate: number;
  programParticipation: number;
  feedbackResponseRate: number;
  loyaltyScore: number;
}

interface PatronSatisfaction {
  overallRating: number;
  collectionSatisfaction: number;
  serviceSatisfaction: number;
  facilitySatisfaction: number;
  digitalServicesSatisfaction: number;
  responseRate: number;
  npsScore: number;
}

interface RetentionAnalysis {
  retentionRate: number;
  churnRate: number;
  atRiskPatrons: number;
  reactivationRate: number;
  lifetimeValue: number;
}

interface DemographicInsight {
  category: string;
  segments: Array<{
    name: string;
    percentage: number;
    trend: 'growing' | 'declining' | 'stable';
  }>;
}

@Injectable()
export class UsageAnalyticsService {
  private readonly logger = new Logger(UsageAnalyticsService.name);

  // Dashboard and Real-time Analytics
  async getDashboardData(patronId?: string, customization?: Record<string, any>): Promise<DashboardData> {
    try {
      const [summary, charts, alerts, recommendations, recentActivity, kpis] = await Promise.all([
        this.getDashboardSummary(),
        this.getAnalyticsCharts(['circulation', 'reservations', 'digital_usage']),
        this.getActiveAlerts(),
        this.getAIRecommendations(),
        this.getRecentActivity(10),
        this.getKeyPerformanceIndicators()
      ]);

      return {
        summary,
        charts,
        alerts,
        recommendations,
        recentActivity,
        kpis
      };
    } catch (error) {
      throw new BadRequestException(`Failed to get dashboard data: ${error.message}`);
    }
  }

  async generateReport(reportType: ReportType, parameters: {
    timeRange: TimeRange;
    startDate?: Date;
    endDate?: Date;
    filters?: AnalyticsFilter;
    format?: 'json' | 'pdf' | 'excel' | 'csv';
    includeCharts?: boolean;
  }): Promise<{
    reportId: string;
    data: any;
    metadata: Record<string, any>;
    generatedAt: Date;
  }> {
    try {
      let reportData: any;

      switch (reportType) {
        case ReportType.CIRCULATION_REPORT:
          reportData = await this.generateCirculationReport(parameters);
          break;
        case ReportType.COLLECTION_ANALYSIS:
          reportData = await this.generateCollectionAnalysis(parameters);
          break;
        case ReportType.PATRON_BEHAVIOR:
          reportData = await this.generatePatronBehaviorReport(parameters);
          break;
        case ReportType.FINANCIAL_SUMMARY:
          reportData = await this.generateFinancialReport(parameters);
          break;
        case ReportType.USAGE_TRENDS:
          reportData = await this.generateUsageTrendsReport(parameters);
          break;
        default:
          throw new BadRequestException(`Unsupported report type: ${reportType}`);
      }

      const reportId = this.generateReportId(reportType);
      
      return {
        reportId,
        data: reportData,
        metadata: {
          reportType,
          parameters,
          recordCount: this.getRecordCount(reportData),
          executionTime: Date.now() - Date.now() // Mock execution time
        },
        generatedAt: new Date()
      };
    } catch (error) {
      throw new BadRequestException(`Report generation failed: ${error.message}`);
    }
  }

  // AI-Powered Analytics
  async getAIRecommendations(focusArea?: RecommendationType): Promise<AIRecommendation[]> {
    try {
      // Mock AI recommendations
      const recommendations: AIRecommendation[] = [
        {
          id: 'rec_001',
          type: RecommendationType.COLLECTION_DEVELOPMENT,
          title: 'Expand Digital Science Collection',
          description: 'Usage data shows 40% increase in demand for digital science resources. Consider expanding STEM e-book collection.',
          confidence: 85,
          impact: 'high',
          effort: 'medium',
          priority: 1,
          supportingData: {
            currentDemand: 156,
            projectedGrowth: '40%',
            budgetRequired: 15000
          },
          actionItems: [
            'Review STEM e-book vendors',
            'Analyze current collection gaps',
            'Prepare budget proposal'
          ],
          estimatedBenefit: 'Increased patron satisfaction and usage by 25%',
          createdAt: new Date()
        },
        {
          id: 'rec_002',
          type: RecommendationType.SPACE_OPTIMIZATION,
          title: 'Optimize Study Room Allocation',
          description: 'Peak usage analysis suggests redistributing study room types to match demand patterns.',
          confidence: 78,
          impact: 'medium',
          effort: 'low',
          priority: 2,
          supportingData: {
            currentUtilization: '68%',
            optimizedUtilization: '85%'
          },
          actionItems: [
            'Convert 2 large rooms to 4 small rooms',
            'Update reservation system',
            'Monitor usage changes'
          ],
          estimatedBenefit: 'Improved space utilization by 17%',
          createdAt: new Date()
        }
      ];

      return focusArea ? recommendations.filter(r => r.type === focusArea) : recommendations;
    } catch (error) {
      throw new BadRequestException(`Failed to get AI recommendations: ${error.message}`);
    }
  }

  async analyzeUsagePatterns(query: AnalyticsQuery): Promise<UsagePattern> {
    try {
      // Mock usage pattern analysis
      return {
        timeSlots: Array.from({ length: 24 }, (_, hour) => ({
          hour,
          usage: Math.floor(Math.random() * 100),
          capacity: 100,
          utilizationRate: Math.floor(Math.random() * 100)
        })),
        weeklyTrends: Array.from({ length: 7 }, (_, day) => ({
          dayOfWeek: day,
          avgUsage: Math.floor(Math.random() * 200),
          peakHour: Math.floor(Math.random() * 24)
        })),
        seasonalTrends: Array.from({ length: 12 }, (_, month) => ({
          month,
          avgUsage: Math.floor(Math.random() * 300),
          variance: Math.floor(Math.random() * 50)
        })),
        patronBehavior: Object.values(PatronSegment).map(segment => ({
          segment,
          avgSessionDuration: Math.floor(Math.random() * 180), // minutes
          preferredTimes: [9, 10, 14, 15], // hours
          commonActivities: ['study', 'research', 'browsing'],
          resourcePreferences: ['books', 'digital', 'databases'],
          engagementScore: Math.floor(Math.random() * 100)
        }))
      };
    } catch (error) {
      throw new BadRequestException(`Usage pattern analysis failed: ${error.message}`);
    }
  }

  // Collection Analytics
  async getCollectionAnalytics(filters?: AnalyticsFilter): Promise<CollectionAnalytics> {
    try {
      // Mock collection analytics
      return {
        totalItems: 125000,
        circulationRate: 2.3,
        turnoverRate: 1.8,
        acquisitionRate: 0.15,
        weedingCandidates: 3420,
        topPerformingItems: await this.getTopPerformingItems(10),
        underperformingItems: await this.getUnderperformingItems(10),
        costPerUse: 3.45,
        roiAnalysis: {
          totalInvestment: 2500000,
          usageValue: 3200000,
          roi: 28,
          paybackPeriod: 18,
          projectedValue: 4100000
        },
        demandForecast: [
          {
            itemCategory: 'STEM',
            currentDemand: 156,
            predictedDemand: 189,
            confidence: 82,
            seasonalFactor: 1.15,
            trendDirection: 'increasing'
          },
          {
            itemCategory: 'Fiction',
            currentDemand: 234,
            predictedDemand: 245,
            confidence: 76,
            seasonalFactor: 1.05,
            trendDirection: 'stable'
          }
        ]
      };
    } catch (error) {
      throw new BadRequestException(`Collection analytics failed: ${error.message}`);
    }
  }

  // Financial Analytics
  async getFinancialAnalytics(timeRange: TimeRange): Promise<FinancialAnalytics> {
    try {
      // Mock financial analytics
      return {
        revenue: {
          fines: 12500,
          fees: 8900,
          printingCopying: 3200,
          other: 1800,
          total: 26400
        },
        expenses: {
          acquisitions: 180000,
          processing: 45000,
          maintenance: 32000,
          staffing: 420000,
          utilities: 28000,
          total: 705000
        },
        budget: {
          allocated: 800000,
          spent: 705000,
          remaining: 95000,
          utilizationRate: 88.1
        },
        trends: [
          {
            period: '2024-Q4',
            revenue: 24800,
            expenses: 695000,
            netIncome: -670200,
            budgetVariance: -5.2
          }
        ],
        costAnalysis: {
          costPerPatron: 156.78,
          costPerCirculation: 8.34,
          costPerVisit: 12.45,
          benchmarkComparison: {
            'Similar Libraries': 145.32,
            'Regional Average': 167.89,
            'National Average': 178.45
          }
        }
      };
    } catch (error) {
      throw new BadRequestException(`Financial analytics failed: ${error.message}`);
    }
  }

  // Patron Analytics
  async getPatronAnalytics(segmentation?: PatronSegment[]): Promise<PatronAnalytics> {
    try {
      // Mock patron analytics
      return {
        totalPatrons: 8456,
        activePatrons: 6234,
        newRegistrations: 234,
        segmentBreakdown: {
          [PatronSegment.UNDERGRADUATE]: 4200,
          [PatronSegment.GRADUATE]: 1800,
          [PatronSegment.FACULTY]: 890,
          [PatronSegment.STAFF]: 1200,
          [PatronSegment.COMMUNITY]: 300,
          [PatronSegment.VISITING]: 66
        },
        engagementMetrics: {
          avgVisitsPerMonth: 3.4,
          avgItemsPerVisit: 2.1,
          digitalEngagementRate: 68.5,
          programParticipation: 23.7,
          feedbackResponseRate: 15.2,
          loyaltyScore: 74.3
        },
        satisfactionMetrics: {
          overallRating: 4.2,
          collectionSatisfaction: 4.1,
          serviceSatisfaction: 4.4,
          facilitySatisfaction: 3.9,
          digitalServicesSatisfaction: 4.0,
          responseRate: 28.5,
          npsScore: 42
        },
        retentionAnalysis: {
          retentionRate: 84.2,
          churnRate: 15.8,
          atRiskPatrons: 456,
          reactivationRate: 12.3,
          lifetimeValue: 1245.67
        },
        demographicInsights: [
          {
            category: 'Age',
            segments: [
              { name: '18-24', percentage: 45.2, trend: 'growing' },
              { name: '25-34', percentage: 28.7, trend: 'stable' },
              { name: '35-44', percentage: 15.1, trend: 'declining' },
              { name: '45+', percentage: 11.0, trend: 'stable' }
            ]
          }
        ]
      };
    } catch (error) {
      throw new BadRequestException(`Patron analytics failed: ${error.message}`);
    }
  }

  // Real-time Monitoring
  async getRealTimeMetrics(): Promise<{
    currentVisitors: number;
    activeCheckouts: number;
    reservationQueue: number;
    systemStatus: 'online' | 'degraded' | 'offline';
    alerts: AnalyticsAlert[];
  }> {
    try {
      return {
        currentVisitors: 156,
        activeCheckouts: 89,
        reservationQueue: 23,
        systemStatus: 'online',
        alerts: await this.getActiveAlerts()
      };
    } catch (error) {
      throw new BadRequestException(`Real-time metrics failed: ${error.message}`);
    }
  }

  // Private helper methods
  private async getDashboardSummary(): Promise<DashboardSummary> {
    return {
      totalCirculations: 15420,
      activePatrons: 6234,
      collectionSize: 125000,
      digitalDownloads: 8934,
      reservationRate: 68.5,
      utilizationRate: 74.2,
      revenue: 26400,
      visitorCount: 1256
    };
  }

  private async getAnalyticsCharts(metricTypes: string[]): Promise<AnalyticsChart[]> {
    return [
      {
        id: 'chart_001',
        type: 'line',
        title: 'Daily Circulation Trends',
        description: 'Items checked out per day over the last 30 days',
        metric: AnalyticsMetric.CIRCULATION,
        data: {
          labels: Array.from({ length: 30 }, (_, i) => `Day ${i + 1}`),
          datasets: [{
            label: 'Checkouts',
            data: Array.from({ length: 30 }, () => Math.floor(Math.random() * 100)),
            borderColor: '#3b82f6',
            fill: false
          }]
        },
        timeRange: TimeRange.MONTH,
        refreshRate: 15
      }
    ];
  }

  private async getActiveAlerts(): Promise<AnalyticsAlert[]> {
    return [
      {
        id: 'alert_001',
        type: 'warning',
        title: 'High Overdue Rate',
        message: 'Overdue items have increased by 15% this week',
        metric: AnalyticsMetric.CIRCULATION,
        threshold: 5.0,
        currentValue: 7.2,
        trend: 'up',
        severity: 'medium',
        actionRequired: true,
        createdAt: new Date()
      }
    ];
  }

  private async getRecentActivity(limit: number): Promise<RecentActivity[]> {
    return Array.from({ length: limit }, (_, i) => ({
      id: `activity_${i + 1}`,
      type: 'circulation',
      description: `Item checked out by patron`,
      timestamp: new Date(Date.now() - i * 300000), // 5 minutes apart
      patronId: `patron_${i + 1}`,
      itemId: `item_${i + 1}`,
      metadata: {}
    }));
  }

  private async getKeyPerformanceIndicators(): Promise<KeyPerformanceIndicator[]> {
    return [
      {
        id: 'kpi_001',
        name: 'Collection Turnover Rate',
        value: 2.3,
        target: 2.5,
        unit: 'ratio',
        trend: {
          direction: 'up',
          percentage: 8.5,
          period: 'month'
        },
        status: 'good',
        category: 'collection'
      }
    ];
  }

  private async generateCirculationReport(parameters: any): Promise<any> {
    return {
      totalCheckouts: 15420,
      totalReturns: 14856,
      overdueItems: 234,
      averageCheckoutDuration: 14.5
    };
  }

  private async generateCollectionAnalysis(parameters: any): Promise<any> {
    return await this.getCollectionAnalytics();
  }

  private async generatePatronBehaviorReport(parameters: any): Promise<any> {
    return await this.getPatronAnalytics();
  }

  private async generateFinancialReport(parameters: any): Promise<any> {
    return await this.getFinancialAnalytics(parameters.timeRange);
  }

  private async generateUsageTrendsReport(parameters: any): Promise<any> {
    return await this.analyzeUsagePatterns({
      metrics: [AnalyticsMetric.CIRCULATION, AnalyticsMetric.RESERVATIONS],
      timeRange: parameters.timeRange,
      granularity: 'day'
    });
  }

  private async getTopPerformingItems(limit: number): Promise<CollectionItem[]> {
    return Array.from({ length: limit }, (_, i) => ({
      id: `item_${i + 1}`,
      title: `Popular Book ${i + 1}`,
      author: `Author ${i + 1}`,
      circulationCount: 45 - i,
      reservationCount: 12 - i,
      lastCirculated: new Date(),
      acquisitionCost: 25.99,
      costPerUse: 0.58,
      demandScore: 95 - i
    }));
  }

  private async getUnderperformingItems(limit: number): Promise<CollectionItem[]> {
    return Array.from({ length: limit }, (_, i) => ({
      id: `item_under_${i + 1}`,
      title: `Underused Book ${i + 1}`,
      author: `Author ${i + 1}`,
      circulationCount: i + 1,
      reservationCount: 0,
      lastCirculated: new Date(Date.now() - (365 + i * 30) * 24 * 60 * 60 * 1000),
      acquisitionCost: 35.99,
      costPerUse: 35.99,
      demandScore: i + 1
    }));
  }

  private generateReportId(reportType: ReportType): string {
    return `report_${reportType}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
  }

  private getRecordCount(data: any): number {
    if (Array.isArray(data)) return data.length;
    if (typeof data === 'object' && data !== null) {
      return Object.keys(data).length;
    }
    return 1;
  }
}