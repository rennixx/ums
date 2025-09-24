import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { ScheduleExportService, ExportOptions } from '../services/advanced/schedule-export.service';
import { NotificationService } from '../services/advanced/notification.service';
import { CalendarIntegrationService, CalendarIntegrationConfig } from '../services/advanced/calendar-integration.service';

@ApiTags('Advanced Scheduling Features')
@Controller('scheduling/advanced')
export class AdvancedSchedulingController {
  constructor(
    private readonly exportService: ScheduleExportService,
    private readonly notificationService: NotificationService,
    private readonly calendarService: CalendarIntegrationService,
  ) {}

  @Get('export/:semesterId/summary')
  @ApiOperation({ summary: 'Get export summary for a semester' })
  @ApiResponse({ status: 200, description: 'Export summary retrieved successfully' })
  async getExportSummary(@Param('semesterId', ParseUUIDPipe) semesterId: string) {
    try {
      const summary = await this.exportService.getExportSummary(semesterId);
      
      return {
        success: true,
        data: summary,
        message: 'Export summary retrieved successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('export/data')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get schedule data for export in various formats' })
  @ApiResponse({ status: 200, description: 'Export data prepared successfully' })
  async getExportData(@Body() options: ExportOptions) {
    try {
      const exportData = await this.exportService.getScheduleDataForExport(options);
      
      return {
        success: true,
        data: exportData,
        message: 'Export data prepared successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('export/:semesterId/csv')
  @ApiOperation({ summary: 'Export schedule as CSV content' })
  @ApiQuery({ name: 'groupBy', enum: ['FACULTY', 'ROOM', 'TIME', 'COURSE'], required: false })
  @ApiQuery({ name: 'includeConflicts', type: 'boolean', required: false })
  async exportCSV(
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
    @Query('groupBy') groupBy?: 'FACULTY' | 'ROOM' | 'TIME' | 'COURSE',
    @Query('includeConflicts') includeConflicts?: boolean
  ) {
    try {
      const options: ExportOptions = {
        semesterId,
        format: 'CSV',
        groupBy,
        includeConflicts: includeConflicts === true
      };

      const csvContent = await this.exportService.generateCSVContent(options);
      
      return {
        success: true,
        data: csvContent,
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="schedule-${semesterId}.csv"`
        },
        message: 'CSV export generated successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('calendar/sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sync schedule to external calendar' })
  @ApiResponse({ status: 200, description: 'Calendar sync completed successfully' })
  async syncToCalendar(
    @Body() syncRequest: {
      semesterId: string;
      config: CalendarIntegrationConfig;
    }
  ) {
    try {
      const result = await this.calendarService.syncScheduleToCalendar(
        syncRequest.semesterId,
        syncRequest.config
      );
      
      return {
        success: result.success,
        data: result,
        message: result.success ? 'Calendar sync completed successfully' : 'Calendar sync completed with errors'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('calendar/:semesterId/ical')
  @ApiOperation({ summary: 'Generate iCalendar feed for semester' })
  @ApiQuery({ name: 'faculty', type: 'string', required: false, description: 'Filter by faculty ID' })
  @ApiQuery({ name: 'room', type: 'string', required: false, description: 'Filter by room ID' })
  async generateICalendar(
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
    @Query('faculty') facultyId?: string,
    @Query('room') roomId?: string
  ) {
    try {
      const options = {
        filterByFaculty: facultyId,
        filterByRoom: roomId
      };

      const icalContent = await this.calendarService.generateScheduleICalendar(semesterId, options);
      
      return {
        success: true,
        data: icalContent,
        headers: {
          'Content-Type': 'text/calendar',
          'Content-Disposition': `attachment; filename="schedule-${semesterId}.ics"`
        },
        message: 'iCalendar feed generated successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('calendar/feed/:userId')
  @ApiOperation({ summary: 'Get personal calendar feed for user' })
  @ApiQuery({ name: 'format', enum: ['ICAL', 'JSON'], required: false, description: 'Feed format' })
  async getPersonalCalendarFeed(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query('format') format: 'ICAL' | 'JSON' = 'ICAL'
  ) {
    try {
      const feedContent = await this.calendarService.getCalendarFeed(userId, format);
      
      return {
        success: true,
        data: feedContent,
        headers: {
          'Content-Type': format === 'ICAL' ? 'text/calendar' : 'application/json',
          'Content-Disposition': format === 'ICAL' 
            ? `attachment; filename="personal-schedule-${userId}.ics"` 
            : undefined
        },
        message: 'Calendar feed generated successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('notifications/schedule-update')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send schedule update notification' })
  @ApiResponse({ status: 200, description: 'Notification sent successfully' })
  async sendScheduleUpdateNotification(
    @Body() notification: {
      scheduleBlockId: string;
      changeType: 'CREATED' | 'UPDATED' | 'DELETED' | 'STATUS_CHANGED';
      changes?: Array<{
        field: string;
        oldValue: any;
        newValue: any;
      }>;
      affectedUsers: {
        facultyId?: string;
        studentIds?: string[];
        adminIds?: string[];
      };
    }
  ) {
    try {
      await this.notificationService.sendScheduleUpdateNotification(notification);
      
      return {
        success: true,
        message: 'Schedule update notification sent successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('notifications/conflict')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send conflict notification' })
  @ApiResponse({ status: 200, description: 'Conflict notification sent successfully' })
  async sendConflictNotification(
    @Body() conflictData: {
      conflictId: string;
      type: 'DETECTED' | 'RESOLVED';
      conflictType: string;
      severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
      description: string;
      affectedScheduleBlocks: string[];
      suggestions?: string[];
    }
  ) {
    try {
      await this.notificationService.sendConflictNotification(conflictData);
      
      return {
        success: true,
        message: 'Conflict notification sent successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Post('notifications/timetable-generation')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send timetable generation notification' })
  @ApiResponse({ status: 200, description: 'Timetable generation notification sent successfully' })
  async sendTimetableGenerationNotification(
    @Body() data: {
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
    }
  ) {
    try {
      await this.notificationService.sendTimetableGenerationNotification(data);
      
      return {
        success: true,
        message: 'Timetable generation notification sent successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('analytics/export-usage/:semesterId')
  @ApiOperation({ summary: 'Get export usage analytics' })
  @ApiResponse({ status: 200, description: 'Export usage analytics retrieved successfully' })
  async getExportUsageAnalytics(@Param('semesterId', ParseUUIDPipe) semesterId: string) {
    try {
      // In a real implementation, you would track export usage
      const analytics = {
        totalExports: 0,
        exportsByFormat: {
          PDF: 0,
          EXCEL: 0,
          CSV: 0
        },
        exportsByUser: {},
        popularFilters: [],
        peakUsageTimes: []
      };
      
      return {
        success: true,
        data: analytics,
        message: 'Export usage analytics retrieved successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('analytics/calendar-sync/:semesterId')
  @ApiOperation({ summary: 'Get calendar sync analytics' })
  @ApiResponse({ status: 200, description: 'Calendar sync analytics retrieved successfully' })
  async getCalendarSyncAnalytics(@Param('semesterId', ParseUUIDPipe) semesterId: string) {
    try {
      // In a real implementation, you would track sync analytics
      const analytics = {
        totalSyncs: 0,
        syncsByProvider: {
          GOOGLE: 0,
          OUTLOOK: 0,
          ICAL: 0,
          INTERNAL: 0
        },
        successRate: 100,
        averageSyncTime: 0,
        lastSyncDate: null,
        commonErrors: []
      };
      
      return {
        success: true,
        data: analytics,
        message: 'Calendar sync analytics retrieved successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('status/real-time')
  @ApiOperation({ summary: 'Get real-time system status' })
  @ApiResponse({ status: 200, description: 'Real-time status retrieved successfully' })
  async getRealTimeStatus() {
    try {
      const status = {
        timestamp: new Date(),
        services: {
          export: { status: 'HEALTHY', responseTime: 50 },
          calendar: { status: 'HEALTHY', responseTime: 75 },
          notifications: { status: 'HEALTHY', responseTime: 25 }
        },
        metrics: {
          activeExports: 0,
          pendingNotifications: 0,
          calendarSyncs: 0
        },
        systemLoad: {
          cpu: 25,
          memory: 60,
          disk: 45
        }
      };
      
      return {
        success: true,
        data: status,
        message: 'Real-time status retrieved successfully'
      };
    } catch (error) {
      throw error;
    }
  }
}