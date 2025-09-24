import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

export interface NotificationTemplate {
  title: string;
  message: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  channels: ('EMAIL' | 'SMS' | 'IN_APP' | 'PUSH' | 'WEBHOOK')[];
}

export interface SendNotificationDto {
  studentId?: string;
  facultyId?: string;
  sectionId?: string;
  type: 'ABSENT_ALERT' | 'LATE_ARRIVAL' | 'ATTENDANCE_WARNING' | 'POLICY_VIOLATION' | 'RISK_ASSESSMENT' | 'MAKEUP_AVAILABLE' | 'ATTENDANCE_REPORT';
  title: string;
  message: string;
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  channels?: ('EMAIL' | 'SMS' | 'IN_APP' | 'PUSH' | 'WEBHOOK')[];
  metadata?: any;
  scheduleFor?: Date;
}

export interface NotificationBatch {
  notifications: SendNotificationDto[];
  batchId: string;
  totalCount: number;
  successCount: number;
  failureCount: number;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
}

@Injectable()
export class AttendanceNotificationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Send attendance notification
   */
  async sendNotification(data: SendNotificationDto) {
    // Create notification record
    const notification = await this.prisma.attendanceNotification.create({
      data: {
        studentId: data.studentId,
        facultyId: data.facultyId,
        sectionId: data.sectionId,
        type: data.type,
        title: data.title,
        message: data.message,
        priority: data.priority || 'MEDIUM',
        channels: data.channels || ['IN_APP'],
        metadata: data.metadata,
        isSent: false
      }
    });

    // Send notification through specified channels
    const results = await this.deliverNotification(notification, data.channels || ['IN_APP']);

    // Update notification status
    await this.prisma.attendanceNotification.update({
      where: { id: notification.id },
      data: {
        isSent: results.some(r => r.success),
        sentAt: new Date()
      }
    });

    return {
      notification,
      deliveryResults: results
    };
  }

  /**
   * Send absence alert
   */
  async sendAbsenceAlert(studentId: string, sessionId: string) {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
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
    });

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!session || !student) return;

    const template = this.getAbsenceAlertTemplate(student, session);

    await this.sendNotification({
      studentId,
      facultyId: session.section.facultyId,
      sectionId: session.sectionId,
      type: 'ABSENT_ALERT',
      title: template.title,
      message: template.message,
      priority: 'MEDIUM',
      channels: ['IN_APP', 'EMAIL'],
      metadata: {
        sessionId,
        courseCode: session.section.course.code,
        sessionDate: session.sessionDate
      }
    });
  }

  /**
   * Send late arrival notification
   */
  async sendLateArrivalNotification(studentId: string, sessionId: string, minutesLate: number) {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: {
        section: {
          include: {
            course: true
          }
        }
      }
    });

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!session || !student) return;

    const template = this.getLateArrivalTemplate(student, session, minutesLate);

    await this.sendNotification({
      studentId,
      facultyId: session.section.facultyId,
      type: 'LATE_ARRIVAL',
      title: template.title,
      message: template.message,
      priority: 'LOW',
      channels: ['IN_APP'],
      metadata: {
        sessionId,
        minutesLate,
        courseCode: session.section.course.code
      }
    });
  }

  /**
   * Send attendance warning
   */
  async sendAttendanceWarning(studentId: string, attendanceRate: number, sectionId?: string) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!student) return;

    const template = this.getAttendanceWarningTemplate(student, attendanceRate);

    await this.sendNotification({
      studentId,
      sectionId,
      type: 'ATTENDANCE_WARNING',
      title: template.title,
      message: template.message,
      priority: attendanceRate < 50 ? 'HIGH' : 'MEDIUM',
      channels: ['IN_APP', 'EMAIL'],
      metadata: {
        attendanceRate,
        warningLevel: attendanceRate < 50 ? 'critical' : 'warning'
      }
    });
  }

  /**
   * Send risk assessment notification
   */
  async sendRiskAssessmentNotification(studentId: string, riskLevel: string, riskFactors: string[]) {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!student) return;

    const template = this.getRiskAssessmentTemplate(student, riskLevel, riskFactors);

    await this.sendNotification({
      studentId,
      type: 'RISK_ASSESSMENT',
      title: template.title,
      message: template.message,
      priority: riskLevel === 'CRITICAL' ? 'URGENT' : riskLevel === 'HIGH' ? 'HIGH' : 'MEDIUM',
      channels: riskLevel === 'CRITICAL' ? ['IN_APP', 'EMAIL', 'SMS'] : ['IN_APP', 'EMAIL'],
      metadata: {
        riskLevel,
        riskFactors
      }
    });
  }

  /**
   * Send makeup session availability notification
   */
  async sendMakeupSessionNotification(studentId: string, makeupSessionId: string) {
    const makeupSession = await this.prisma.makeupSession.findUnique({
      where: { id: makeupSessionId },
      include: {
        section: {
          include: {
            course: true
          }
        },
        originalSession: true
      }
    });

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        user: {
          include: {
            profile: true
          }
        }
      }
    });

    if (!makeupSession || !student) return;

    const template = this.getMakeupSessionTemplate(student, makeupSession);

    await this.sendNotification({
      studentId,
      sectionId: makeupSession.sectionId,
      type: 'MAKEUP_AVAILABLE',
      title: template.title,
      message: template.message,
      priority: 'MEDIUM',
      channels: ['IN_APP', 'EMAIL'],
      metadata: {
        makeupSessionId,
        originalSessionDate: makeupSession.originalSession.sessionDate,
        makeupSessionDate: makeupSession.scheduleDate
      }
    });
  }

  /**
   * Send batch notifications
   */
  async sendBatchNotifications(notifications: SendNotificationDto[]): Promise<NotificationBatch> {
    const batchId = `BATCH_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    let successCount = 0;
    let failureCount = 0;

    const results = [];

    for (const notification of notifications) {
      try {
        const result = await this.sendNotification(notification);
        results.push({ ...notification, success: true, result });
        successCount++;
      } catch (error) {
        results.push({ ...notification, success: false, error: error.message });
        failureCount++;
      }
    }

    return {
      notifications: results,
      batchId,
      totalCount: notifications.length,
      successCount,
      failureCount,
      status: failureCount === 0 ? 'COMPLETED' : successCount === 0 ? 'FAILED' : 'COMPLETED'
    };
  }

  /**
   * Get notifications for a user
   */
  async getUserNotifications(userId: string, unreadOnly = false, limit = 50) {
    const where: any = {};

    // Find student or faculty record for this user
    const student = await this.prisma.student.findUnique({ where: { userId } });
    const faculty = await this.prisma.faculty.findUnique({ where: { userId } });

    if (student) {
      where.studentId = student.id;
    } else if (faculty) {
      where.facultyId = faculty.id;
    } else {
      return { notifications: [], unreadCount: 0 };
    }

    if (unreadOnly) {
      where.isRead = false;
    }

    const [notifications, unreadCount] = await Promise.all([
      this.prisma.attendanceNotification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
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
          faculty: {
            include: {
              user: {
                include: {
                  profile: true
                }
              }
            }
          },
          section: {
            include: {
              course: true
            }
          }
        }
      }),
      this.prisma.attendanceNotification.count({
        where: { ...where, isRead: false }
      })
    ]);

    return { notifications, unreadCount };
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, userId: string) {
    // Verify user has access to this notification
    const notification = await this.prisma.attendanceNotification.findUnique({
      where: { id: notificationId },
      include: {
        student: { include: { user: true } },
        faculty: { include: { user: true } }
      }
    });

    if (!notification) return;

    const hasAccess = 
      (notification.student?.user.id === userId) ||
      (notification.faculty?.user.id === userId);

    if (!hasAccess) return;

    return this.prisma.attendanceNotification.update({
      where: { id: notificationId },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string) {
    // Find student or faculty record for this user
    const student = await this.prisma.student.findUnique({ where: { userId } });
    const faculty = await this.prisma.faculty.findUnique({ where: { userId } });

    const where: any = { isRead: false };

    if (student) {
      where.studentId = student.id;
    } else if (faculty) {
      where.facultyId = faculty.id;
    } else {
      return;
    }

    return this.prisma.attendanceNotification.updateMany({
      where,
      data: {
        isRead: true,
        readAt: new Date()
      }
    });
  }

  /**
   * Get notification statistics
   */
  async getNotificationStatistics(startDate?: Date, endDate?: Date) {
    const where: any = {};

    if (startDate || endDate) {
      where.createdAt = {
        ...(startDate && { gte: startDate }),
        ...(endDate && { lte: endDate })
      };
    }

    const notifications = await this.prisma.attendanceNotification.findMany({
      where
    });

    const totalNotifications = notifications.length;
    const sentNotifications = notifications.filter(n => n.isSent).length;
    const readNotifications = notifications.filter(n => n.isRead).length;

    const byType = notifications.reduce((acc, n) => {
      acc[n.type] = (acc[n.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const byPriority = notifications.reduce((acc, n) => {
      acc[n.priority] = (acc[n.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      summary: {
        totalNotifications,
        sentNotifications,
        readNotifications,
        deliveryRate: totalNotifications > 0 ? (sentNotifications / totalNotifications) * 100 : 0,
        readRate: sentNotifications > 0 ? (readNotifications / sentNotifications) * 100 : 0
      },
      breakdown: {
        byType,
        byPriority
      }
    };
  }

  /**
   * Deliver notification through specified channels
   */
  private async deliverNotification(notification: any, channels: string[]) {
    const results = [];

    for (const channel of channels) {
      try {
        let success = false;

        switch (channel) {
          case 'EMAIL':
            success = await this.sendEmail(notification);
            break;
          case 'SMS':
            success = await this.sendSMS(notification);
            break;
          case 'IN_APP':
            success = true; // In-app notifications are stored in database
            break;
          case 'PUSH':
            success = await this.sendPushNotification(notification);
            break;
          case 'WEBHOOK':
            success = await this.sendWebhook(notification);
            break;
        }

        results.push({ channel, success });
      } catch (error) {
        results.push({ channel, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Send email notification (placeholder implementation)
   */
  private async sendEmail(notification: any): Promise<boolean> {
    // Placeholder - integrate with actual email service
    console.log(`Sending email notification: ${notification.title}`);
    return true;
  }

  /**
   * Send SMS notification (placeholder implementation)
   */
  private async sendSMS(notification: any): Promise<boolean> {
    // Placeholder - integrate with actual SMS service
    console.log(`Sending SMS notification: ${notification.title}`);
    return true;
  }

  /**
   * Send push notification (placeholder implementation)
   */
  private async sendPushNotification(notification: any): Promise<boolean> {
    // Placeholder - integrate with actual push notification service
    console.log(`Sending push notification: ${notification.title}`);
    return true;
  }

  /**
   * Send webhook notification (placeholder implementation)
   */
  private async sendWebhook(notification: any): Promise<boolean> {
    // Placeholder - integrate with actual webhook service
    console.log(`Sending webhook notification: ${notification.title}`);
    return true;
  }

  /**
   * Notification template methods
   */
  private getAbsenceAlertTemplate(student: any, session: any): NotificationTemplate {
    return {
      title: 'Absence Alert',
      message: `${student.user.profile.firstName} ${student.user.profile.lastName} was absent from ${session.section.course.name} on ${session.sessionDate.toLocaleDateString()}.`,
      priority: 'MEDIUM',
      channels: ['IN_APP', 'EMAIL']
    };
  }

  private getLateArrivalTemplate(student: any, session: any, minutesLate: number): NotificationTemplate {
    return {
      title: 'Late Arrival',
      message: `${student.user.profile.firstName} ${student.user.profile.lastName} arrived ${minutesLate} minutes late to ${session.section.course.name}.`,
      priority: 'LOW',
      channels: ['IN_APP']
    };
  }

  private getAttendanceWarningTemplate(student: any, attendanceRate: number): NotificationTemplate {
    const level = attendanceRate < 50 ? 'critical' : 'warning';
    return {
      title: `Attendance ${level.charAt(0).toUpperCase() + level.slice(1)}`,
      message: `Your attendance rate has dropped to ${attendanceRate.toFixed(1)}%. Please contact your academic advisor.`,
      priority: attendanceRate < 50 ? 'HIGH' : 'MEDIUM',
      channels: ['IN_APP', 'EMAIL']
    };
  }

  private getRiskAssessmentTemplate(student: any, riskLevel: string, riskFactors: string[]): NotificationTemplate {
    return {
      title: `Academic Risk Assessment - ${riskLevel}`,
      message: `Risk factors identified: ${riskFactors.join(', ')}. Academic support services are available.`,
      priority: riskLevel === 'CRITICAL' ? 'URGENT' : 'HIGH',
      channels: ['IN_APP', 'EMAIL']
    };
  }

  private getMakeupSessionTemplate(student: any, makeupSession: any): NotificationTemplate {
    return {
      title: 'Makeup Session Available',
      message: `A makeup session for ${makeupSession.section.course.name} is available on ${makeupSession.scheduleDate.toLocaleDateString()}.`,
      priority: 'MEDIUM',
      channels: ['IN_APP', 'EMAIL']
    };
  }
}