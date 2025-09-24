import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

export interface AttendanceAnalyticsFilter {
  studentId?: string;
  sectionId?: string;
  semesterId?: string;
  startDate?: Date;
  endDate?: Date;
  courseId?: string;
  facultyId?: string;
}

export interface AttendanceReport {
  summary: {
    totalSessions: number;
    totalStudents: number;
    averageAttendanceRate: number;
    trendDirection: 'IMPROVING' | 'STABLE' | 'DECLINING' | 'CRITICAL';
  };
  detailed: {
    byStudent: Array<{
      student: any;
      attendanceRate: number;
      totalSessions: number;
      attendedSessions: number;
      lateArrivals: number;
      absences: number;
      trend: string;
      riskLevel: string;
    }>;
    bySession: Array<{
      session: any;
      attendanceRate: number;
      totalStudents: number;
      presentStudents: number;
      lateStudents: number;
      absentStudents: number;
    }>;
  };
}

export interface StudentRiskAssessment {
  studentId: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  attendanceRate: number;
  trendDirection: 'IMPROVING' | 'STABLE' | 'DECLINING' | 'CRITICAL';
  riskFactors: string[];
  recommendations: string[];
  lastCalculated: Date;
}

export interface PredictiveAnalytics {
  atRiskStudents: Array<{
    student: any;
    predictedFailureRate: number;
    currentAttendanceRate: number;
    trend: string;
    interventionRecommendations: string[];
  }>;
  attendanceTrends: {
    overall: Array<{ date: Date; attendanceRate: number }>;
    byCourse: Record<string, Array<{ date: Date; attendanceRate: number }>>;
    byTimeOfDay: Record<number, number>;
    byDayOfWeek: Record<number, number>;
  };
}

@Injectable()
export class AttendanceAnalyticsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generate comprehensive attendance analytics
   */
  async generateAttendanceAnalytics(
    filter: AttendanceAnalyticsFilter,
    recalculate = false
  ) {
    // Check if we have recent analytics and don't need to recalculate
    if (!recalculate) {
      const existingAnalytics = await this.getExistingAnalytics(filter);
      if (existingAnalytics && this.isAnalyticsFresh(existingAnalytics.lastCalculated)) {
        return existingAnalytics;
      }
    }

    const analytics = await this.calculateAnalytics(filter);
    
    // Store analytics for future use
    await this.storeAnalytics(analytics, filter);
    
    return analytics;
  }

  /**
   * Calculate real-time analytics
   */
  private async calculateAnalytics(filter: AttendanceAnalyticsFilter) {
    const attendanceRecords = await this.getAttendanceRecords(filter);
    const sessions = await this.getAttendanceSessions(filter);
    
    // Calculate summary statistics
    const summary = this.calculateSummaryStatistics(attendanceRecords, sessions);
    
    // Calculate detailed breakdowns
    const studentBreakdown = await this.calculateStudentBreakdown(attendanceRecords, filter);
    const sessionBreakdown = this.calculateSessionBreakdown(sessions);
    
    // Calculate trends
    const trends = await this.calculateTrends(filter);
    
    // Identify at-risk students
    const atRiskStudents = await this.identifyAtRiskStudents(filter);

    return {
      summary,
      detailed: {
        byStudent: studentBreakdown,
        bySession: sessionBreakdown
      },
      trends,
      atRiskStudents,
      lastCalculated: new Date()
    };
  }

  /**
   * Get attendance records based on filter
   */
  private async getAttendanceRecords(filter: AttendanceAnalyticsFilter) {
    const where: any = {};

    if (filter.studentId) {
      where.studentId = filter.studentId;
    }

    if (filter.sectionId) {
      where.session = { sectionId: filter.sectionId };
    }

    if (filter.startDate || filter.endDate) {
      where.session = {
        ...where.session,
        sessionDate: {
          ...(filter.startDate && { gte: filter.startDate }),
          ...(filter.endDate && { lte: filter.endDate })
        }
      };
    }

    return this.prisma.attendanceRecord.findMany({
      where,
      include: {
        student: {
          include: {
            user: {
              include: {
                profile: true
              }
            }
          }
        },
        session: {
          include: {
            section: {
              include: {
                course: true,
                faculty: {
                  include: {
                    user: {
                      include: {
                        profile: true
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });
  }

  /**
   * Get attendance sessions based on filter
   */
  private async getAttendanceSessions(filter: AttendanceAnalyticsFilter) {
    const where: any = {};

    if (filter.sectionId) {
      where.sectionId = filter.sectionId;
    }

    if (filter.semesterId) {
      where.section = { semesterId: filter.semesterId };
    }

    if (filter.startDate || filter.endDate) {
      where.sessionDate = {
        ...(filter.startDate && { gte: filter.startDate }),
        ...(filter.endDate && { lte: filter.endDate })
      };
    }

    return this.prisma.attendanceSession.findMany({
      where,
      include: {
        section: {
          include: {
            course: true,
            enrollments: true,
            faculty: {
              include: {
                user: {
                  include: {
                    profile: true
                  }
                }
              }
            }
          }
        },
        attendanceRecords: {
          include: {
            student: {
              include: {
                user: {
                  include: {
                    profile: true
                  }
                }
              }
            }
          }
        }
      }
    });
  }

  /**
   * Calculate summary statistics
   */
  private calculateSummaryStatistics(records: any[], sessions: any[]) {
    const totalSessions = sessions.length;
    const totalStudents = new Set(records.map(r => r.studentId)).size;
    
    const sessionAttendanceRates = sessions.map(session => session.attendanceRate || 0);
    const averageAttendanceRate = sessionAttendanceRates.length > 0 
      ? sessionAttendanceRates.reduce((sum, rate) => sum + rate, 0) / sessionAttendanceRates.length
      : 0;

    // Calculate trend direction
    const recentSessions = sessions
      .sort((a, b) => new Date(b.sessionDate).getTime() - new Date(a.sessionDate).getTime())
      .slice(0, Math.min(10, sessions.length));
    
    const trendDirection = this.calculateTrendDirection(recentSessions);

    return {
      totalSessions,
      totalStudents,
      averageAttendanceRate: Math.round(averageAttendanceRate * 100) / 100,
      trendDirection
    };
  }

  /**
   * Calculate student breakdown
   */
  private async calculateStudentBreakdown(records: any[], filter: AttendanceAnalyticsFilter) {
    const studentRecords = records.reduce((acc, record) => {
      const studentId = record.studentId;
      if (!acc[studentId]) {
        acc[studentId] = {
          student: record.student,
          records: []
        };
      }
      acc[studentId].records.push(record);
      return acc;
    }, {} as Record<string, any>);

    const breakdown = [];

    for (const [studentId, data] of Object.entries(studentRecords)) {
      const studentRecordsList = (data as any).records;
      const totalSessions = studentRecordsList.length;
      const attendedSessions = studentRecordsList.filter((r: any) => 
        r.status === 'PRESENT' || (r.status === 'ABSENT' && r.isExcused)
      ).length;
      const lateArrivals = studentRecordsList.filter((r: any) => r.isLate).length;
      const absences = studentRecordsList.filter((r: any) => 
        r.status === 'ABSENT' && !r.isExcused
      ).length;

      const attendanceRate = totalSessions > 0 ? (attendedSessions / totalSessions) * 100 : 0;
      
      // Calculate trend for this student
      const recentRecords = studentRecordsList
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, Math.min(5, studentRecordsList.length));
      
      const trend = this.calculateStudentTrend(recentRecords);
      const riskLevel = this.calculateRiskLevel(attendanceRate, trend, lateArrivals, absences);

      breakdown.push({
        student: (data as any).student,
        attendanceRate: Math.round(attendanceRate * 100) / 100,
        totalSessions,
        attendedSessions,
        lateArrivals,
        absences,
        trend,
        riskLevel
      });
    }

    return breakdown.sort((a, b) => a.attendanceRate - b.attendanceRate);
  }

  /**
   * Calculate session breakdown
   */
  private calculateSessionBreakdown(sessions: any[]) {
    return sessions.map(session => ({
      session: {
        id: session.id,
        date: session.sessionDate,
        startTime: session.startTime,
        course: session.section.course.name,
        sectionCode: session.section.sectionCode
      },
      attendanceRate: session.attendanceRate || 0,
      totalStudents: session.totalStudents,
      presentStudents: session.presentStudents,
      lateStudents: session.lateStudents,
      absentStudents: session.absentStudents
    })).sort((a, b) => a.attendanceRate - b.attendanceRate);
  }

  /**
   * Calculate attendance trends
   */
  private async calculateTrends(filter: AttendanceAnalyticsFilter) {
    const sessions = await this.getAttendanceSessions({
      ...filter,
      startDate: filter.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // Last 90 days
      endDate: filter.endDate || new Date()
    });

    // Overall trend by date
    const dailyAttendance = sessions.reduce((acc, session) => {
      const date = session.sessionDate.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { totalSessions: 0, totalAttendanceRate: 0 };
      }
      acc[date].totalSessions++;
      acc[date].totalAttendanceRate += session.attendanceRate || 0;
      return acc;
    }, {} as Record<string, any>);

    const overall = Object.entries(dailyAttendance).map(([date, data]) => ({
      date: new Date(date),
      attendanceRate: (data as any).totalAttendanceRate / (data as any).totalSessions
    })).sort((a, b) => a.date.getTime() - b.date.getTime());

    // Trend by course
    const byCourse = sessions.reduce((acc, session) => {
      const courseCode = session.section.course.code;
      if (!acc[courseCode]) {
        acc[courseCode] = [];
      }
      acc[courseCode].push({
        date: session.sessionDate,
        attendanceRate: session.attendanceRate || 0
      });
      return acc;
    }, {} as Record<string, any>);

    // Trend by time of day
    const byTimeOfDay = sessions.reduce((acc, session) => {
      const hour = session.startTime.getHours();
      acc[hour] = (acc[hour] || 0) + Number(session.attendanceRate || 0);
      return acc;
    }, {} as Record<number, number>);

    // Trend by day of week
    const byDayOfWeek = sessions.reduce((acc, session) => {
      const dayOfWeek = session.sessionDate.getDay();
      acc[dayOfWeek] = (acc[dayOfWeek] || 0) + Number(session.attendanceRate || 0);
      return acc;
    }, {} as Record<number, number>);

    return {
      overall,
      byCourse,
      byTimeOfDay,
      byDayOfWeek
    };
  }

  /**
   * Identify at-risk students using predictive analytics
   */
  async identifyAtRiskStudents(filter: AttendanceAnalyticsFilter): Promise<StudentRiskAssessment[]> {
    const studentBreakdown = await this.calculateStudentBreakdown(
      await this.getAttendanceRecords(filter),
      filter
    );

    const atRiskStudents = studentBreakdown
      .filter(student => student.riskLevel === 'HIGH' || student.riskLevel === 'CRITICAL')
      .map(student => {
        const riskFactors = this.identifyRiskFactors(student);
        const recommendations = this.generateRecommendations(student, riskFactors);

        return {
          studentId: student.student.id,
          riskLevel: student.riskLevel as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
          attendanceRate: student.attendanceRate,
          trendDirection: student.trend as 'IMPROVING' | 'STABLE' | 'DECLINING' | 'CRITICAL',
          riskFactors,
          recommendations,
          lastCalculated: new Date()
        };
      });

    return atRiskStudents;
  }

  /**
   * Generate predictive analytics
   */
  async generatePredictiveAnalytics(filter: AttendanceAnalyticsFilter): Promise<PredictiveAnalytics> {
    const analytics = await this.calculateAnalytics(filter);
    const atRiskStudents = analytics.atRiskStudents;

    // Calculate predicted failure rates using attendance patterns
    const studentsWithPredictions = await Promise.all(
      atRiskStudents.map(async (student) => {
        const predictedFailureRate = this.calculatePredictedFailureRate(student);
        const interventionRecommendations = this.generateInterventionRecommendations(student);

        return {
          student: analytics.detailed.byStudent.find(s => s.student.id === student.studentId)?.student,
          predictedFailureRate,
          currentAttendanceRate: student.attendanceRate,
          trend: student.trendDirection,
          interventionRecommendations
        };
      })
    );

    return {
      atRiskStudents: studentsWithPredictions,
      attendanceTrends: analytics.trends
    };
  }

  /**
   * Calculate trend direction
   */
  private calculateTrendDirection(recentSessions: any[]): 'IMPROVING' | 'STABLE' | 'DECLINING' | 'CRITICAL' {
    if (recentSessions.length < 3) return 'STABLE';

    const attendanceRates = recentSessions.map(s => s.attendanceRate || 0);
    const firstHalf = attendanceRates.slice(0, Math.floor(attendanceRates.length / 2));
    const secondHalf = attendanceRates.slice(Math.floor(attendanceRates.length / 2));

    const firstAvg = firstHalf.reduce((sum, rate) => sum + rate, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, rate) => sum + rate, 0) / secondHalf.length;

    const difference = secondAvg - firstAvg;

    if (difference > 5) return 'IMPROVING';
    if (difference < -10) return 'CRITICAL';
    if (difference < -5) return 'DECLINING';
    return 'STABLE';
  }

  /**
   * Calculate student trend
   */
  private calculateStudentTrend(recentRecords: any[]): string {
    if (recentRecords.length < 3) return 'STABLE';

    const presentCount = recentRecords.filter(r => r.status === 'PRESENT').length;
    const attendanceRate = (presentCount / recentRecords.length) * 100;

    if (attendanceRate > 80) return 'GOOD';
    if (attendanceRate > 60) return 'MODERATE';
    if (attendanceRate > 40) return 'DECLINING';
    return 'CRITICAL';
  }

  /**
   * Calculate risk level
   */
  private calculateRiskLevel(
    attendanceRate: number, 
    trend: string, 
    lateArrivals: number, 
    absences: number
  ): string {
    let riskScore = 0;

    // Attendance rate factor
    if (attendanceRate < 50) riskScore += 4;
    else if (attendanceRate < 70) riskScore += 3;
    else if (attendanceRate < 85) riskScore += 1;

    // Trend factor
    if (trend === 'CRITICAL') riskScore += 3;
    else if (trend === 'DECLINING') riskScore += 2;

    // Late arrivals factor
    if (lateArrivals > 5) riskScore += 2;
    else if (lateArrivals > 2) riskScore += 1;

    // Absences factor
    if (absences > 5) riskScore += 2;
    else if (absences > 2) riskScore += 1;

    if (riskScore >= 7) return 'CRITICAL';
    if (riskScore >= 5) return 'HIGH';
    if (riskScore >= 3) return 'MEDIUM';
    return 'LOW';
  }

  /**
   * Identify risk factors for a student
   */
  private identifyRiskFactors(student: any): string[] {
    const factors = [];

    if (student.attendanceRate < 50) factors.push('Very low attendance rate');
    else if (student.attendanceRate < 70) factors.push('Low attendance rate');

    if (student.trend === 'CRITICAL') factors.push('Critical declining trend');
    else if (student.trend === 'DECLINING') factors.push('Declining attendance trend');

    if (student.lateArrivals > 5) factors.push('Frequent late arrivals');
    if (student.absences > 5) factors.push('High number of unexcused absences');

    return factors;
  }

  /**
   * Generate recommendations for student improvement
   */
  private generateRecommendations(student: any, riskFactors: string[]): string[] {
    const recommendations = [];

    if (riskFactors.some(f => f.includes('attendance rate'))) {
      recommendations.push('Schedule academic counseling session');
      recommendations.push('Review course engagement strategies');
    }

    if (riskFactors.some(f => f.includes('late arrivals'))) {
      recommendations.push('Discuss time management strategies');
      recommendations.push('Consider schedule adjustments if possible');
    }

    if (riskFactors.some(f => f.includes('absences'))) {
      recommendations.push('Investigate attendance barriers');
      recommendations.push('Provide makeup session opportunities');
    }

    if (riskFactors.some(f => f.includes('declining'))) {
      recommendations.push('Immediate intervention required');
      recommendations.push('Contact student support services');
    }

    return recommendations;
  }

  /**
   * Calculate predicted failure rate based on attendance patterns
   */
  private calculatePredictedFailureRate(student: StudentRiskAssessment): number {
    let failureRate = 0;

    // Base rate on attendance
    if (student.attendanceRate < 40) failureRate = 85;
    else if (student.attendanceRate < 50) failureRate = 70;
    else if (student.attendanceRate < 60) failureRate = 50;
    else if (student.attendanceRate < 70) failureRate = 30;
    else if (student.attendanceRate < 80) failureRate = 15;
    else failureRate = 5;

    // Adjust based on trend
    if (student.trendDirection === 'CRITICAL') failureRate += 20;
    else if (student.trendDirection === 'DECLINING') failureRate += 10;
    else if (student.trendDirection === 'IMPROVING') failureRate -= 15;

    return Math.min(100, Math.max(0, failureRate));
  }

  /**
   * Generate intervention recommendations
   */
  private generateInterventionRecommendations(student: StudentRiskAssessment): string[] {
    const recommendations = [];

    if (student.riskLevel === 'CRITICAL') {
      recommendations.push('Immediate academic intervention required');
      recommendations.push('Schedule emergency counseling session');
      recommendations.push('Consider course withdrawal deadline');
    } else if (student.riskLevel === 'HIGH') {
      recommendations.push('Schedule academic support meeting');
      recommendations.push('Implement attendance monitoring plan');
      recommendations.push('Connect with tutoring services');
    }

    return recommendations;
  }

  /**
   * Check if analytics are fresh (calculated within last hour)
   */
  private isAnalyticsFresh(lastCalculated: Date): boolean {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return lastCalculated > oneHourAgo;
  }

  /**
   * Get existing analytics from database
   */
  private async getExistingAnalytics(filter: AttendanceAnalyticsFilter) {
    return this.prisma.attendanceAnalytics.findFirst({
      where: {
        studentId: filter.studentId,
        sectionId: filter.sectionId,
        semesterId: filter.semesterId
      },
      orderBy: { lastCalculated: 'desc' }
    });
  }

  /**
   * Store calculated analytics
   */
  private async storeAnalytics(analytics: any, filter: AttendanceAnalyticsFilter) {
    // Implementation would store analytics in the database
    // This is a simplified version
    return this.prisma.attendanceAnalytics.create({
      data: {
        studentId: filter.studentId,
        sectionId: filter.sectionId,
        semesterId: filter.semesterId,
        periodStart: filter.startDate || new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        periodEnd: filter.endDate || new Date(),
        totalSessions: analytics.summary.totalSessions,
        attendedSessions: 0, // Would be calculated properly
        lateArrivals: 0,
        excusedAbsences: 0,
        unexcusedAbsences: 0,
        attendanceRate: analytics.summary.averageAttendanceRate,
        lateRate: 0,
        trendDirection: analytics.summary.trendDirection,
        riskLevel: 'LOW', // Would be calculated properly
        lastCalculated: new Date()
      }
    });
  }
}