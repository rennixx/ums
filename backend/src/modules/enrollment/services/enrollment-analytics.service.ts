import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../../shared/services/prisma.service';
import {
  EnrollmentStatisticsCreateDto,
  EnrollmentReportDto,
  SemesterAnalyticsDto,
  DepartmentAnalyticsDto,
  CourseAnalyticsDto,
  WaitlistAnalyticsDto,
  RealTimeStatsDto,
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
        conflictCount,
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
        this.prisma.scheduleConflict.count({
          where: {
            section1: { semesterId: currentSemester.id },
            isResolved: false,
          },
        }),
      ]);

      // Calculate capacity utilization
      const capacityData = await this.prisma.section.aggregate({
        where: {
          semesterId: currentSemester.id,
          isActive: true,
        },
        _sum: {
          capacity: true,
        },
      });

      const utilizationRate = capacityData._sum.capacity
        ? (totalEnrollments / capacityData._sum.capacity) * 100
        : 0;

      return {
        semesterId: currentSemester.id,
        semesterName: currentSemester.name,
        totalEnrollments,
        totalWaitlisted,
        totalSections,
        activeCarts,
        pendingValidations,
        conflictCount,
        totalCapacity: capacityData._sum.capacity || 0,
        utilizationRate: Math.round(utilizationRate * 100) / 100,
        lastUpdated: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to generate real-time statistics', error);
      throw error;
    }
  }

  /**
   * Generate comprehensive semester analytics
   */
  async getSemesterAnalytics(semesterId: string): Promise<SemesterAnalyticsDto> {
    try {
      const semester = await this.prisma.semester.findUnique({
        where: { id: semesterId },
      });

      if (!semester) {
        throw new Error('Semester not found');
      }

      // Get basic enrollment counts - simplified approach
      const enrollmentTrends = await this.prisma.enrollment.findMany({
        where: {
          section: { semesterId },
          status: 'ENROLLED',
        },
        select: {
          enrolledAt: true,
        },
        orderBy: {
          enrolledAt: 'asc',
        },
      });

      // Group by date manually
      const trendsMap = new Map<string, number>();
      enrollmentTrends.forEach((enrollment) => {
        const dateKey = enrollment.enrolledAt.toISOString().split('T')[0];
        trendsMap.set(dateKey, (trendsMap.get(dateKey) || 0) + 1);
      });

      // Department-wise enrollment - simplified approach
      const sections = await this.prisma.section.findMany({
        where: { semesterId },
        include: {
          course: {
            include: { department: true },
          },
          _count: {
            select: {
              enrollments: {
                where: { status: 'ENROLLED' },
              },
            },
          },
        },
      });

      const departmentData = sections.reduce((acc, section) => {
        const deptName = section.course.department.name;
        const enrollmentCount = section._count.enrollments;
        
        const existing = acc.find(d => d.departmentName === deptName);
        if (existing) {
          existing.enrollmentCount += enrollmentCount;
        } else {
          acc.push({
            departmentName: deptName,
            enrollmentCount,
          });
        }
        return acc;
      }, [] as Array<{ departmentName: string; enrollmentCount: number }>);

      // Course popularity - simplified approach
      const courseSections = await this.prisma.section.findMany({
        where: { semesterId },
        include: {
          course: true,
          _count: {
            select: {
              enrollments: {
                where: { status: 'ENROLLED' },
              },
            },
          },
        },
        orderBy: {
          enrollments: {
            _count: 'desc',
          },
        },
        take: 10,
      });

      const courseDetails = courseSections.map((section) => ({
        courseCode: section.course.code,
        courseName: section.course.name,
        enrollmentCount: section._count.enrollments,
      }));

      // Waitlist statistics - simplified approach
      const waitlistStats = await this.prisma.waitlist.findMany({
        where: {
          section: { semesterId },
        },
        select: {
          status: true,
        },
      });

      const waitlistCounts = waitlistStats.reduce((acc, waitlist) => {
        acc[waitlist.status] = (acc[waitlist.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return {
        semesterId,
        semesterName: semester.name,
        enrollmentTrends: Array.from(trendsMap.entries()).map(([date, count]) => ({
          date: new Date(date),
          count,
        })),
        departmentStats: departmentData,
        popularCourses: courseDetails,
        waitlistStats: Object.entries(waitlistCounts).map(([status, count]) => ({
          status,
          count,
        })),
        generatedAt: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to generate semester analytics', error);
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

      // Course-wise enrollment - simplified approach
      const deptSections = await this.prisma.section.findMany({
        where: whereClause,
        include: {
          course: true,
          _count: {
            select: {
              enrollments: {
                where: { status: 'ENROLLED' },
              },
            },
          },
        },
      });

      const courseDetails = deptSections.map((section) => ({
        courseCode: section.course.code,
        courseName: section.course.name,
        enrollmentCount: section._count.enrollments,
      }));

      // Capacity utilization
      const capacitySections = await this.prisma.section.findMany({
        where: whereClause,
        include: {
          _count: {
            select: { enrollments: true },
          },
        },
      });

      const capacityData = capacitySections.map((section) => ({
        sectionId: section.id,
        capacity: section.capacity,
        enrolled: section._count.enrollments,
        utilizationRate: (section._count.enrollments / section.capacity) * 100,
      }));

      const avgUtilization =
        capacityData.reduce((sum, data) => sum + data.utilizationRate, 0) /
        capacityData.length;

      return {
        departmentId,
        departmentName: department.name,
        totalEnrollments,
        courseEnrollments: courseDetails,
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
   * Generate course analytics
   */
  async getCourseAnalytics(
    courseId: string,
    semesterId?: string,
  ): Promise<CourseAnalyticsDto> {
    try {
      const course = await this.prisma.course.findUnique({
        where: { id: courseId },
      });

      if (!course) {
        throw new Error('Course not found');
      }

      const whereClause = semesterId
        ? { courseId, semesterId }
        : { courseId };

      const sections = await this.prisma.section.findMany({
        where: whereClause,
        include: {
          _count: {
            select: {
              enrollments: true,
              waitlists: true,
            },
          },
          enrollments: {
            where: { status: 'ENROLLED' },
          },
          waitlists: {
            where: { status: 'ACTIVE' },
          },
        },
      });

      const sectionStats = sections.map((section) => ({
        sectionCode: section.sectionCode,
        capacity: section.capacity,
        enrolled: section._count.enrollments,
        waitlisted: section._count.waitlists,
        utilizationRate: (section._count.enrollments / section.capacity) * 100,
      }));

      const totalEnrolled = sectionStats.reduce(
        (sum, stat) => sum + stat.enrolled,
        0,
      );
      const totalWaitlisted = sectionStats.reduce(
        (sum, stat) => sum + stat.waitlisted,
        0,
      );
      const totalCapacity = sectionStats.reduce(
        (sum, stat) => sum + stat.capacity,
        0,
      );

      // Enrollment history over time
      const enrollmentHistory = await this.prisma.enrollment.groupBy({
        by: ['enrolledAt'],
        where: {
          section: whereClause,
          status: 'ENROLLED',
        },
        _count: {
          id: true,
        },
        orderBy: {
          enrolledAt: 'asc',
        },
      });

      return {
        courseId,
        courseCode: course.code,
        courseName: course.name,
        totalEnrolled,
        totalWaitlisted,
        totalCapacity,
        overallUtilization: (totalEnrolled / totalCapacity) * 100,
        sectionStats,
        enrollmentHistory: enrollmentHistory.map((history) => ({
          date: history.enrolledAt,
          count: history._count.id,
        })),
        generatedAt: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to generate course analytics', error);
      throw error;
    }
  }

  /**
   * Generate waitlist analytics
   */
  async getWaitlistAnalytics(
    semesterId?: string,
  ): Promise<WaitlistAnalyticsDto> {
    try {
      const whereClause = semesterId
        ? { section: { semesterId } }
        : {};

      // Overall waitlist statistics
      const waitlistStats = await this.prisma.waitlist.groupBy({
        by: ['status'],
        where: whereClause,
        _count: {
          id: true,
        },
      });

      // Top waitlisted courses
      const topWaitlistedCourses = await this.prisma.waitlist.groupBy({
        by: ['sectionId'],
        where: {
          ...whereClause,
          status: 'ACTIVE',
        },
        _count: {
          id: true,
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
        take: 10,
      });

      const courseDetails = await Promise.all(
        topWaitlistedCourses.map(async (waitlist) => {
          const section = await this.prisma.section.findUnique({
            where: { id: waitlist.sectionId },
            include: { course: true },
          });
          return {
            courseCode: section?.course.code || 'Unknown',
            courseName: section?.course.name || 'Unknown',
            sectionCode: section?.sectionCode || 'Unknown',
            waitlistCount: waitlist._count.id,
          };
        }),
      );

      // Average wait time analysis
      const processedWaitlists = await this.prisma.waitlist.findMany({
        where: {
          ...whereClause,
          status: { in: ['ENROLLED', 'REMOVED'] },
          removedAt: { not: null },
        },
        select: {
          joinedAt: true,
          removedAt: true,
          enrolledAt: true,
        },
      });

      const waitTimes = processedWaitlists.map((waitlist) => {
        const endDate = waitlist.enrolledAt || waitlist.removedAt!;
        return endDate.getTime() - waitlist.joinedAt.getTime();
      });

      const avgWaitTime =
        waitTimes.length > 0
          ? waitTimes.reduce((sum, time) => sum + time, 0) / waitTimes.length
          : 0;

      return {
        overallStats: waitlistStats.map((stat) => ({
          status: stat.status,
          count: stat._count.id,
        })),
        topWaitlistedCourses: courseDetails,
        averageWaitTime: Math.round(avgWaitTime / (1000 * 60 * 60 * 24)), // Convert to days
        generatedAt: new Date(),
      };
    } catch (error) {
      this.logger.error('Failed to generate waitlist analytics', error);
      throw error;
    }
  }

  /**
   * Generate comprehensive enrollment report
   */
  async generateEnrollmentReport(
    semesterId: string,
    includeDetails = false,
  ): Promise<EnrollmentReportDto> {
    try {
      const [
        realTimeStats,
        semesterAnalytics,
        waitlistAnalytics,
      ] = await Promise.all([
        this.getRealTimeStatistics(semesterId),
        this.getSemesterAnalytics(semesterId),
        this.getWaitlistAnalytics(semesterId),
      ]);

      const report: EnrollmentReportDto = {
        semesterId,
        generatedAt: new Date(),
        summary: {
          totalEnrollments: realTimeStats.totalEnrollments,
          totalWaitlisted: realTimeStats.totalWaitlisted,
          utilizationRate: realTimeStats.utilizationRate,
          activeCarts: realTimeStats.activeCarts,
        },
        analytics: {
          semesterAnalytics,
          waitlistAnalytics,
        },
      };

      if (includeDetails) {
        // Get department analytics for all departments
        const departments = await this.prisma.department.findMany({
          where: { isActive: true },
        });

        const departmentAnalytics = await Promise.all(
          departments.map((dept) =>
            this.getDepartmentAnalytics(dept.id, semesterId),
          ),
        );

        report.departmentAnalytics = departmentAnalytics;
      }

      return report;
    } catch (error) {
      this.logger.error('Failed to generate enrollment report', error);
      throw error;
    }
  }

  /**
   * Scheduled task to update enrollment statistics
   */
  @Cron(CronExpression.EVERY_HOUR)
  async updateEnrollmentStatistics() {
    try {
      this.logger.log('Starting scheduled enrollment statistics update');

      const currentSemester = await this.prisma.semester.findFirst({
        where: { isCurrent: true },
      });

      if (!currentSemester) {
        this.logger.warn('No current semester found for statistics update');
        return;
      }

      const stats = await this.getRealTimeStatistics(currentSemester.id);

      // Store statistics in database
      await this.prisma.enrollmentStatistics.create({
        data: {
          sectionId: currentSemester.id, // Using semesterId as sectionId for now
          semesterId: currentSemester.id,
          enrolledCount: stats.totalEnrollments,
          waitlistCount: stats.totalWaitlisted,
          droppedCount: 0,
          capacity: stats.totalCapacity,
          utilizationRate: stats.utilizationRate,
          metadata: {
            totalSections: stats.totalSections,
            activeCarts: stats.activeCarts,
            pendingValidations: stats.pendingValidations,
          },
        },
      });

      this.logger.log('Enrollment statistics updated successfully');
    } catch (error) {
      this.logger.error('Failed to update enrollment statistics', error);
    }
  }

  /**
   * Get historical statistics for trend analysis
   */
  async getHistoricalStatistics(
    semesterId: string,
    reportType: 'HOURLY' | 'DAILY' | 'WEEKLY' = 'DAILY',
    limit = 30,
  ) {
    try {
      return await this.prisma.enrollmentStatistics.findMany({
        where: {
          semesterId,
        },
        orderBy: {
          lastUpdated: 'desc',
        },
        take: limit,
      });
    } catch (error) {
      this.logger.error('Failed to fetch historical statistics', error);
      throw error;
    }
  }
}