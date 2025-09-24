import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import {
  RealTimeStatsDto,
  EnrollmentReportDto,
  DepartmentAnalyticsDto,
} from '../dtos/analytics.dto';

@Injectable()
export class EnrollmentAnalyticsService {
  private readonly logger = new Logger(EnrollmentAnalyticsService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Generate real-time enrollment statistics
   */
  async getRealTimeStatistics(semesterId?: string): Promise<RealTimeStatsDto> {
    try {
      const currentSemester = semesterId
        ? await this.prisma.semester.findUnique({
            where: { id: semesterId },
          })
        : await this.prisma.semester.findFirst({
            where: { isCurrent: true },
          });

      if (!currentSemester) {
        throw new Error('No active semester found');
      }

      // Get basic enrollment counts
      const [
        totalEnrollments,
        totalWaitlisted,
        totalSections,
        activeCarts,
        pendingValidations,
      ] = await Promise.all([
        this.prisma.enrollment.count({
          where: {
            section: { semesterId: currentSemester.id },
            status: 'ENROLLED',
          },
        }),
        this.prisma.waitlist.count({
          where: {
            section: { semesterId: currentSemester.id },
            status: 'ACTIVE',
          },
        }),
        this.prisma.section.count({
          where: {
            semesterId: currentSemester.id,
            isActive: true,
          },
        }),
        this.prisma.enrollmentCart.count({
          where: {
            semesterId: currentSemester.id,
            status: 'ACTIVE',
          },
        }),
        this.prisma.enrollmentValidation.count({
          where: {
            section: { semesterId: currentSemester.id },
            status: 'PENDING',
          },
        }),
      ]);

      // Calculate capacity utilization
      const sections = await this.prisma.section.findMany({
        where: {
          semesterId: currentSemester.id,
          isActive: true,
        },
        select: {
          capacity: true,
        },
      });

      const totalCapacity = sections.reduce((sum, section) => sum + section.capacity, 0);
      const utilizationRate = totalCapacity > 0 ? (totalEnrollments / totalCapacity) * 100 : 0;

      return {
        semesterId: currentSemester.id,
        semesterName: currentSemester.name,
        totalEnrollments,
        totalWaitlisted,
        totalSections,
        activeCarts,
        pendingValidations,
        conflictCount: 0, // Simplified for now
        totalCapacity,
        utilizationRate: Math.round(utilizationRate * 100) / 100,
        lastUpdated: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to generate real-time statistics', error);
      throw error;
    }
  }

  /**
   * Generate department analytics
   */
  async getDepartmentAnalytics(
    departmentId: string,
    semesterId?: string,
  ): Promise<DepartmentAnalyticsDto> {
    try {
      const department = await this.prisma.department.findUnique({
        where: { id: departmentId },
      });

      if (!department) {
        throw new Error('Department not found');
      }

      const whereClause = semesterId
        ? {
            course: { departmentId },
            semesterId,
          }
        : {
            course: { departmentId },
          };

      // Total enrollments
      const totalEnrollments = await this.prisma.enrollment.count({
        where: {
          section: whereClause,
          status: 'ENROLLED',
        },
      });

      // Get sections with enrollment counts
      const sections = await this.prisma.section.findMany({
        where: whereClause,
        include: {
          course: true,
          enrollments: {
            where: { status: 'ENROLLED' },
          },
        },
      });

      // Course-wise enrollment summary
      const courseMap = new Map<string, { code: string; name: string; count: number }>();
      
      sections.forEach((section) => {
        const key = section.course.id;
        if (courseMap.has(key)) {
          courseMap.get(key)!.count += section.enrollments.length;
        } else {
          courseMap.set(key, {
            code: section.course.code,
            name: section.course.name,
            count: section.enrollments.length,
          });
        }
      });

      const courseEnrollments = Array.from(courseMap.values()).map((course) => ({
        courseCode: course.code,
        courseName: course.name,
        enrollmentCount: course.count,
      }));

      // Capacity utilization
      const capacityData = sections.map((section) => ({
        sectionId: section.id,
        capacity: section.capacity,
        enrolled: section.enrollments.length,
        utilizationRate: (section.enrollments.length / section.capacity) * 100,
      }));

      const avgUtilization =
        capacityData.length > 0
          ? capacityData.reduce((sum, data) => sum + data.utilizationRate, 0) / capacityData.length
          : 0;

      return {
        departmentId,
        departmentName: department.name,
        totalEnrollments,
        courseEnrollments,
        capacityUtilization: {
          sections: capacityData,
          averageUtilization: Math.round(avgUtilization * 100) / 100,
        },
        generatedAt: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to generate department analytics', error);
      throw error;
    }
  }

  /**
   * Generate enrollment summary report
   */
  async getEnrollmentSummary(semesterId: string) {
    try {
      const stats = await this.getRealTimeStatistics(semesterId);

      // Get departments
      const departments = await this.prisma.department.findMany({
        where: { isActive: true },
      });

      // Get top courses by enrollment
      const sections = await this.prisma.section.findMany({
        where: { semesterId, isActive: true },
        include: {
          course: true,
          enrollments: {
            where: { status: 'ENROLLED' },
          },
        },
        orderBy: {
          enrollments: {
            _count: 'desc',
          },
        },
        take: 10,
      });

      const popularCourses = sections.map((section) => ({
        courseCode: section.course.code,
        courseName: section.course.name,
        enrollmentCount: section.enrollments.length,
        capacity: section.capacity,
        utilizationRate: (section.enrollments.length / section.capacity) * 100,
      }));

      // Get waitlist summary
      const waitlistSections = await this.prisma.section.findMany({
        where: { semesterId, isActive: true },
        include: {
          course: true,
          waitlists: {
            where: { status: 'ACTIVE' },
          },
        },
        orderBy: {
          waitlists: {
            _count: 'desc',
          },
        },
        take: 10,
      });

      const topWaitlistedCourses = waitlistSections
        .filter((section) => section.waitlists.length > 0)
        .map((section) => ({
          courseCode: section.course.code,
          courseName: section.course.name,
          sectionCode: section.sectionCode,
          waitlistCount: section.waitlists.length,
        }));

      return {
        semesterId,
        generatedAt: new Date(),
        summary: {
          totalEnrollments: stats.totalEnrollments,
          totalWaitlisted: stats.totalWaitlisted,
          utilizationRate: stats.utilizationRate,
          activeCarts: stats.activeCarts,
        },
        popularCourses,
        topWaitlistedCourses,
        departmentCount: departments.length,
      };
    } catch (error) {
      this.logger.error('Failed to generate enrollment summary', error);
      throw error;
    }
  }

  /**
   * Get enrollment trends for a semester
   */
  async getEnrollmentTrends(semesterId: string, days = 30) {
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const enrollments = await this.prisma.enrollment.findMany({
        where: {
          section: { semesterId },
          status: 'ENROLLED',
          enrolledAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        select: {
          enrolledAt: true,
        },
        orderBy: {
          enrolledAt: 'asc',
        },
      });

      // Group by date
      const trendsMap = new Map<string, number>();
      
      enrollments.forEach((enrollment) => {
        const dateKey = enrollment.enrolledAt.toISOString().split('T')[0];
        trendsMap.set(dateKey, (trendsMap.get(dateKey) || 0) + 1);
      });

      const trends = Array.from(trendsMap.entries()).map(([date, count]) => ({
        date: new Date(date),
        count,
      }));

      return {
        semesterId,
        trends,
        totalEnrollments: enrollments.length,
        period: `${days} days`,
        generatedAt: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to get enrollment trends', error);
      throw error;
    }
  }

  /**
   * Get capacity analysis for sections
   */
  async getCapacityAnalysis(semesterId: string) {
    try {
      const sections = await this.prisma.section.findMany({
        where: { semesterId, isActive: true },
        include: {
          course: {
            include: { department: true },
          },
          enrollments: {
            where: { status: 'ENROLLED' },
          },
          waitlists: {
            where: { status: 'ACTIVE' },
          },
        },
      });

      const analysis = sections.map((section) => {
        const enrolled = section.enrollments.length;
        const waitlisted = section.waitlists.length;
        const capacity = section.capacity;
        const utilization = (enrolled / capacity) * 100;

        return {
          sectionId: section.id,
          courseCode: section.course.code,
          courseName: section.course.name,
          sectionCode: section.sectionCode,
          departmentName: section.course.department.name,
          capacity,
          enrolled,
          waitlisted,
          available: capacity - enrolled,
          utilizationRate: Math.round(utilization * 100) / 100,
          isOversubscribed: enrolled > capacity,
          hasWaitlist: waitlisted > 0,
        };
      });

      // Summary statistics
      const totalCapacity = analysis.reduce((sum, s) => sum + s.capacity, 0);
      const totalEnrolled = analysis.reduce((sum, s) => sum + s.enrolled, 0);
      const overallUtilization = (totalEnrolled / totalCapacity) * 100;

      const oversubscribed = analysis.filter((s) => s.isOversubscribed);
      const underutilized = analysis.filter((s) => s.utilizationRate < 50);
      const optimal = analysis.filter((s) => s.utilizationRate >= 70 && s.utilizationRate <= 90);

      return {
        semesterId,
        sections: analysis,
        summary: {
          totalSections: analysis.length,
          totalCapacity,
          totalEnrolled,
          overallUtilization: Math.round(overallUtilization * 100) / 100,
          oversubscribedCount: oversubscribed.length,
          underutilizedCount: underutilized.length,
          optimalCount: optimal.length,
        },
        generatedAt: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to get capacity analysis', error);
      throw error;
    }
  }
}