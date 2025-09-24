import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../../config/prisma.service';

export interface NotificationPayload {
  id: string;
  type: 'SCHEDULE_UPDATED' | 'CONFLICT_DETECTED' | 'CONFLICT_RESOLVED' | 'TIMETABLE_GENERATED' | 'EXPORT_READY';
  title: string;
  message: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  data?: any;
  recipients: string[]; // User IDs
  channels: ('EMAIL' | 'SMS' | 'IN_APP' | 'WEBSOCKET')[];
  timestamp: Date;
}

export interface ScheduleUpdateNotification {
  scheduleBlockId: string;
  changeType: 'CREATED' | 'UPDATED' | 'DELETED' | 'STATUS_CHANGED';
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
  affectedUsers: {
    facultyId?: string;
    studentIds?: string[];
    adminIds?: string[];
  };
}

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(private readonly prisma: PrismaService) {}

  async sendScheduleUpdateNotification(notification: ScheduleUpdateNotification): Promise<void> {
    try {
      this.logger.log(`Sending schedule update notification for block ${notification.scheduleBlockId}`);

      // Get schedule block details
      const scheduleBlock = await this.prisma.scheduleBlock.findUnique({
        where: { id: notification.scheduleBlockId },
        include: {
          course: { select: { code: true, name: true } },
          section: { select: { sectionCode: true } },
          faculty: {
            select: {
              user: {
                select: {
                  id: true,
                  email: true,
                  profile: {
                    select: { firstName: true, lastName: true }
                  }
                }
              }
            }
          },
          room: { select: { building: true, roomNumber: true } },
          timeSlot: { select: { dayOfWeek: true, startTime: true, endTime: true } }
        }
      });

      if (!scheduleBlock) {
        this.logger.warn(`Schedule block ${notification.scheduleBlockId} not found`);
        return;
      }

      // Create notification payload
      const payload: NotificationPayload = {
        id: `schedule_update_${Date.now()}`,
        type: 'SCHEDULE_UPDATED',
        title: this.getNotificationTitle(notification.changeType, scheduleBlock),
        message: this.getNotificationMessage(notification, scheduleBlock),
        severity: this.getNotificationSeverity(notification.changeType),
        data: {
          scheduleBlock,
          changeType: notification.changeType,
          changes: notification.changes
        },
        recipients: await this.getNotificationRecipients(notification),
        channels: ['IN_APP', 'EMAIL'],
        timestamp: new Date()
      };

      // Send notifications
      await this.sendNotifications(payload);

      this.logger.log(`Successfully sent schedule update notification for block ${notification.scheduleBlockId}`);
    } catch (error) {
      this.logger.error(`Error sending schedule update notification: ${error.message}`, error.stack);
      throw error;
    }
  }

  async sendConflictNotification(conflictData: {
    conflictId: string;
    type: 'DETECTED' | 'RESOLVED';
    conflictType: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description: string;
    affectedScheduleBlocks: string[];
    suggestions?: string[];
  }): Promise<void> {
    try {
      this.logger.log(`Sending conflict ${conflictData.type.toLowerCase()} notification`);

      // Get affected schedule blocks with details
      const scheduleBlocks = await this.prisma.scheduleBlock.findMany({
        where: { id: { in: conflictData.affectedScheduleBlocks } },
        include: {
          course: { select: { code: true, name: true } },
          faculty: {
            select: {
              user: {
                select: {
                  id: true,
                  email: true,
                  profile: { select: { firstName: true, lastName: true } }
                }
              }
            }
          }
        }
      });

      // Get all affected users
      const affectedUserIds = new Set<string>();
      scheduleBlocks.forEach(block => {
        if (block.faculty?.user?.id) {
          affectedUserIds.add(block.faculty.user.id);
        }
      });

      // Add administrators
      const admins = await this.prisma.user.findMany({
        where: { 
          userRoles: {
            some: {
              role: {
                name: { in: ['ADMIN', 'REGISTRAR'] }
              }
            }
          }
        },
        select: { id: true }
      });
      admins.forEach(admin => affectedUserIds.add(admin.id));

      const payload: NotificationPayload = {
        id: `conflict_${conflictData.type.toLowerCase()}_${Date.now()}`,
        type: conflictData.type === 'DETECTED' ? 'CONFLICT_DETECTED' : 'CONFLICT_RESOLVED',
        title: `Schedule Conflict ${conflictData.type === 'DETECTED' ? 'Detected' : 'Resolved'}`,
        message: this.getConflictNotificationMessage(conflictData, scheduleBlocks),
        severity: conflictData.severity,
        data: {
          conflictId: conflictData.conflictId,
          conflictType: conflictData.conflictType,
          scheduleBlocks,
          suggestions: conflictData.suggestions
        },
        recipients: Array.from(affectedUserIds),
        channels: conflictData.severity === 'CRITICAL' ? ['IN_APP', 'EMAIL', 'SMS'] : ['IN_APP', 'EMAIL'],
        timestamp: new Date()
      };

      await this.sendNotifications(payload);

      this.logger.log(`Successfully sent conflict ${conflictData.type.toLowerCase()} notification`);
    } catch (error) {
      this.logger.error(`Error sending conflict notification: ${error.message}`, error.stack);
      throw error;
    }
  }

  async sendTimetableGenerationNotification(data: {
    semesterId: string;
    status: 'STARTED' | 'COMPLETED' | 'FAILED';
    generatedBy: string;
    statistics?: {
      totalBlocks: number;
      conflicts: number;
      fitness: number;
      executionTime: number;
    };
    errorMessage?: string;
  }): Promise<void> {
    try {
      this.logger.log(`Sending timetable generation notification - status: ${data.status}`);

      // Get semester details
      const semester = await this.prisma.semester.findUnique({
        where: { id: data.semesterId },
        select: { name: true, year: true }
      });

      // Get administrators and registrars
      const admins = await this.prisma.user.findMany({
        where: { 
          userRoles: {
            some: {
              role: {
                name: { in: ['ADMIN', 'REGISTRAR'] }
              }
            }
          }
        },
        select: { id: true }
      });

      const payload: NotificationPayload = {
        id: `timetable_generation_${Date.now()}`,
        type: 'TIMETABLE_GENERATED',
        title: `Timetable Generation ${data.status === 'COMPLETED' ? 'Completed' : data.status === 'FAILED' ? 'Failed' : 'Started'}`,
        message: this.getTimetableGenerationMessage(data, semester),
        severity: data.status === 'FAILED' ? 'HIGH' : data.status === 'COMPLETED' ? 'MEDIUM' : 'LOW',
        data: {
          semesterId: data.semesterId,
          semester,
          status: data.status,
          statistics: data.statistics,
          errorMessage: data.errorMessage
        },
        recipients: admins.map(admin => admin.id),
        channels: ['IN_APP', 'EMAIL'],
        timestamp: new Date()
      };

      await this.sendNotifications(payload);

      this.logger.log(`Successfully sent timetable generation notification`);
    } catch (error) {
      this.logger.error(`Error sending timetable generation notification: ${error.message}`, error.stack);
      throw error;
    }
  }

  async sendExportReadyNotification(data: {
    exportId: string;
    format: string;
    semesterId: string;
    requestedBy: string;
    downloadUrl: string;
    expiresAt: Date;
  }): Promise<void> {
    try {
      this.logger.log(`Sending export ready notification for export ${data.exportId}`);

      const payload: NotificationPayload = {
        id: `export_ready_${Date.now()}`,
        type: 'EXPORT_READY',
        title: 'Schedule Export Ready',
        message: `Your ${data.format} export is ready for download. The download link will expire on ${data.expiresAt.toLocaleString()}.`,
        severity: 'LOW',
        data: {
          exportId: data.exportId,
          format: data.format,
          downloadUrl: data.downloadUrl,
          expiresAt: data.expiresAt
        },
        recipients: [data.requestedBy],
        channels: ['IN_APP', 'EMAIL'],
        timestamp: new Date()
      };

      await this.sendNotifications(payload);

      this.logger.log(`Successfully sent export ready notification`);
    } catch (error) {
      this.logger.error(`Error sending export ready notification: ${error.message}`, error.stack);
      throw error;
    }
  }

  private async sendNotifications(payload: NotificationPayload): Promise<void> {
    // Store notification in database for in-app notifications
    try {
      await this.storeInAppNotifications(payload);
    } catch (error) {
      this.logger.error(`Error storing in-app notifications: ${error.message}`);
    }

    // Send email notifications
    if (payload.channels.includes('EMAIL')) {
      try {
        await this.sendEmailNotifications(payload);
      } catch (error) {
        this.logger.error(`Error sending email notifications: ${error.message}`);
      }
    }

    // Send SMS notifications
    if (payload.channels.includes('SMS')) {
      try {
        await this.sendSMSNotifications(payload);
      } catch (error) {
        this.logger.error(`Error sending SMS notifications: ${error.message}`);
      }
    }

    // Send WebSocket notifications for real-time updates
    if (payload.channels.includes('WEBSOCKET')) {
      try {
        await this.sendWebSocketNotifications(payload);
      } catch (error) {
        this.logger.error(`Error sending WebSocket notifications: ${error.message}`);
      }
    }
  }

  private async storeInAppNotifications(payload: NotificationPayload): Promise<void> {
    // Store notifications for each recipient
    const notifications = payload.recipients.map(userId => ({
      id: `${payload.id}_${userId}`,
      userId,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      severity: payload.severity,
      data: payload.data,
      isRead: false,
      createdAt: payload.timestamp,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    }));

    // In a real implementation, you would store these in a notifications table
    this.logger.log(`Stored ${notifications.length} in-app notifications`);
  }

  private async sendEmailNotifications(payload: NotificationPayload): Promise<void> {
    // Get recipient email addresses
    const users = await this.prisma.user.findMany({
      where: { id: { in: payload.recipients } },
      select: { id: true, email: true, profile: { select: { firstName: true, lastName: true } } }
    });

    for (const user of users) {
      // In a real implementation, you would integrate with an email service
      this.logger.log(`Would send email to ${user.email}: ${payload.title}`);
    }
  }

  private async sendSMSNotifications(payload: NotificationPayload): Promise<void> {
    // Get recipient phone numbers
    const users = await this.prisma.user.findMany({
      where: { id: { in: payload.recipients } },
      include: { profile: { select: { phone: true } } }
    });

    for (const user of users) {
      if (user.profile?.phone) {
        // In a real implementation, you would integrate with an SMS service
        this.logger.log(`Would send SMS to ${user.profile.phone}: ${payload.title}`);
      }
    }
  }

  private async sendWebSocketNotifications(payload: NotificationPayload): Promise<void> {
    // In a real implementation, you would emit WebSocket events
    this.logger.log(`Would send WebSocket notification to ${payload.recipients.length} users: ${payload.title}`);
  }

  private getNotificationTitle(changeType: string, scheduleBlock: any): string {
    const courseInfo = `${scheduleBlock.course.code} ${scheduleBlock.section.sectionCode}`;
    
    switch (changeType) {
      case 'CREATED':
        return `New Class Scheduled: ${courseInfo}`;
      case 'UPDATED':
        return `Class Schedule Updated: ${courseInfo}`;
      case 'DELETED':
        return `Class Cancelled: ${courseInfo}`;
      case 'STATUS_CHANGED':
        return `Class Status Changed: ${courseInfo}`;
      default:
        return `Schedule Change: ${courseInfo}`;
    }
  }

  private getNotificationMessage(notification: ScheduleUpdateNotification, scheduleBlock: any): string {
    const courseInfo = `${scheduleBlock.course.code} - ${scheduleBlock.course.name}`;
    const timeInfo = `${scheduleBlock.timeSlot.dayOfWeek} ${scheduleBlock.timeSlot.startTime}-${scheduleBlock.timeSlot.endTime}`;
    const roomInfo = `${scheduleBlock.room.building} ${scheduleBlock.room.roomNumber}`;
    
    let message = `Course: ${courseInfo}\nTime: ${timeInfo}\nRoom: ${roomInfo}`;
    
    if (notification.changes && notification.changes.length > 0) {
      message += '\n\nChanges:';
      notification.changes.forEach(change => {
        message += `\n• ${change.field}: ${change.oldValue} → ${change.newValue}`;
      });
    }
    
    return message;
  }

  private getConflictNotificationMessage(conflictData: any, scheduleBlocks: any[]): string {
    let message = `${conflictData.conflictType} conflict ${conflictData.type.toLowerCase()}\n\n`;
    message += `Description: ${conflictData.description}\n\n`;
    message += 'Affected Classes:\n';
    
    scheduleBlocks.forEach(block => {
      message += `• ${block.course.code} ${block.course.name}\n`;
    });
    
    if (conflictData.suggestions && conflictData.suggestions.length > 0) {
      message += '\nSuggested Actions:\n';
      conflictData.suggestions.forEach(suggestion => {
        message += `• ${suggestion}\n`;
      });
    }
    
    return message;
  }

  private getTimetableGenerationMessage(data: any, semester: any): string {
    let message = `Timetable generation for ${semester?.name} ${semester?.year} `;
    
    switch (data.status) {
      case 'STARTED':
        message += 'has been initiated.';
        break;
      case 'COMPLETED':
        message += 'has been completed successfully.';
        if (data.statistics) {
          message += `\n\nStatistics:`;
          message += `\n• Total Classes: ${data.statistics.totalBlocks}`;
          message += `\n• Conflicts: ${data.statistics.conflicts}`;
          message += `\n• Fitness Score: ${data.statistics.fitness.toFixed(2)}`;
          message += `\n• Execution Time: ${data.statistics.executionTime}ms`;
        }
        break;
      case 'FAILED':
        message += 'has failed.';
        if (data.errorMessage) {
          message += `\n\nError: ${data.errorMessage}`;
        }
        break;
    }
    
    return message;
  }

  private getNotificationSeverity(changeType: string): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    switch (changeType) {
      case 'DELETED':
      case 'STATUS_CHANGED':
        return 'HIGH';
      case 'UPDATED':
        return 'MEDIUM';
      case 'CREATED':
      default:
        return 'LOW';
    }
  }

  private async getNotificationRecipients(notification: ScheduleUpdateNotification): Promise<string[]> {
    const recipients = new Set<string>();

    // Add faculty member
    if (notification.affectedUsers.facultyId) {
      const faculty = await this.prisma.faculty.findUnique({
        where: { id: notification.affectedUsers.facultyId },
        select: { userId: true }
      });
      if (faculty) {
        recipients.add(faculty.userId);
      }
    }

    // Add students
    if (notification.affectedUsers.studentIds) {
      notification.affectedUsers.studentIds.forEach(id => recipients.add(id));
    }

    // Add administrators
    if (notification.affectedUsers.adminIds) {
      notification.affectedUsers.adminIds.forEach(id => recipients.add(id));
    } else {
      // Default: notify all admins and registrars
      const admins = await this.prisma.user.findMany({
        where: { 
          userRoles: {
            some: {
              role: {
                name: { in: ['ADMIN', 'REGISTRAR'] }
              }
            }
          }
        },
        select: { id: true }
      });
      admins.forEach(admin => recipients.add(admin.id));
    }

    return Array.from(recipients);
  }
}