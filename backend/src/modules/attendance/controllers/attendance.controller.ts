import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
  ValidationPipe,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { AttendanceService } from '../services/attendance.service';
import { AttendanceSessionService } from '../services/attendance-session.service';
import { AttendancePolicyService } from '../services/attendance-policy.service';
import { QRCodeService } from '../services/qr-code.service';
import { GeofencingService } from '../services/geofencing.service';
import { AttendanceAnalyticsService } from '../services/attendance-analytics.service';
import { AttendanceNotificationService } from '../services/attendance-notification.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(
    private readonly attendanceService: AttendanceService,
    private readonly sessionService: AttendanceSessionService,
    private readonly policyService: AttendancePolicyService,
    private readonly qrCodeService: QRCodeService,
    private readonly geofencingService: GeofencingService,
    private readonly analyticsService: AttendanceAnalyticsService,
    private readonly notificationService: AttendanceNotificationService,
  ) {}

  // Basic attendance operations
  @Post('record')
  @Roles('FACULTY', 'ADMIN', 'STAFF')
  async recordAttendance(
    @Body() recordDto: any,
    @CurrentUser() user: any,
  ) {
    try {
      const attendance = await this.attendanceService.recordAttendance({
        ...recordDto,
        location: typeof recordDto.location === 'object' 
          ? JSON.stringify(recordDto.location) 
          : recordDto.location || ''
      });
      return {
        success: true,
        data: attendance,
        message: 'Attendance recorded successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to record attendance',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Get('records')
  async getAttendanceRecords(
    @Query('studentId') studentId?: string,
    @Query('sessionId') sessionId?: string,
    @Query('sectionId') sectionId?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
  ) {
    const filter = {
      ...(studentId && { studentId }),
      ...(sessionId && { sessionId }),
      ...(sectionId && { sectionId })
    };

    const result = await this.attendanceService.getAttendanceRecords(filter);

    return {
      success: true,
      data: result,
      message: 'Attendance records retrieved successfully'
    };
  }

  // Session management
  @Post('sessions')
  @Roles('FACULTY', 'ADMIN', 'STAFF')
  async createSession(
    @Body() sessionDto: any,
    @CurrentUser() user: any,
  ) {
    try {
      const session = await this.sessionService.createSession({
        ...sessionDto,
        createdBy: user.id
      });
      return {
        success: true,
        data: session,
        message: 'Attendance session created successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to create session',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Get('sessions')
  async getSessions(
    @Query('sectionId') sectionId?: string,
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '50',
  ) {
    const filter = {
      ...(sectionId && { sectionId }),
      ...(status && { status })
    };

    const result = await this.sessionService.getSessions(
      filter,
      parseInt(page),
      parseInt(limit)
    );

    return {
      success: true,
      data: result,
      message: 'Sessions retrieved successfully'
    };
  }

  @Post('sessions/:id/start')
  @Roles('FACULTY', 'ADMIN', 'STAFF')
  async startSession(@Param('id', ParseUUIDPipe) id: string) {
    try {
      const session = await this.sessionService.startSession(id);
      return {
        success: true,
        data: session,
        message: 'Session started successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to start session',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Post('sessions/:id/end')
  @Roles('FACULTY', 'ADMIN', 'STAFF')
  async endSession(@Param('id', ParseUUIDPipe) id: string) {
    try {
      const session = await this.sessionService.endSession(id);
      return {
        success: true,
        data: session,
        message: 'Session ended successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to end session',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  // QR Code operations
  @Post('sessions/:id/qr-code')
  @Roles('FACULTY', 'ADMIN', 'STAFF')
  async generateQRCode(@Param('id', ParseUUIDPipe) sessionId: string) {
    try {
      const qrCode = await this.qrCodeService.generateQRCode(sessionId);
      return {
        success: true,
        data: qrCode,
        message: 'QR code generated successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to generate QR code',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Post('qr-scan')
  @Roles('STUDENT', 'FACULTY', 'ADMIN', 'STAFF')
  async scanQRCode(
    @Body() scanDto: any,
    @CurrentUser() user: any,
  ) {
    try {
      const result = await this.qrCodeService.processQRScan(scanDto);
      return {
        success: true,
        data: result,
        message: 'QR code scanned successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Invalid QR code',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  // Policy management
  @Post('policies')
  @Roles('ADMIN', 'ACADEMIC_AFFAIRS')
  async createPolicy(
    @Body() policyDto: any,
    @CurrentUser() user: any,
  ) {
    try {
      const policy = await this.policyService.createPolicy({
        ...policyDto,
        createdBy: user.id
      });
      return {
        success: true,
        data: policy,
        message: 'Attendance policy created successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to create policy',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Get('policies')
  async getPolicies(
    @Query('active') active?: string,
    @Query('limit') limit?: string,
  ) {
    const policies = await this.policyService.getAllPolicies(active !== 'true');
    return {
      success: true,
      data: policies,
      message: 'Policies retrieved successfully'
    };
  }

  // Analytics
  @Get('analytics')
  @Roles('FACULTY', 'ADMIN', 'ACADEMIC_AFFAIRS')
  async getAnalytics(
    @Query('studentId') studentId?: string,
    @Query('sectionId') sectionId?: string,
  ) {
    try {
      const analytics = await this.analyticsService.generateAttendanceAnalytics({
        studentId,
        sectionId
      });
      return {
        success: true,
        data: analytics,
        message: 'Analytics generated successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to generate analytics',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  @Get('analytics/at-risk')
  @Roles('FACULTY', 'ADMIN', 'ACADEMIC_AFFAIRS')
  async getAtRiskStudents(
    @Query('sectionId') sectionId?: string,
  ) {
    const students = await this.analyticsService.identifyAtRiskStudents({
      sectionId: sectionId
    });
    return {
      success: true,
      data: students,
      message: 'At-risk students identified successfully'
    };
  }

  // Notifications
  @Post('notifications')
  @Roles('FACULTY', 'ADMIN', 'STAFF')
  async sendNotification(
    @Body() notificationDto: any,
    @CurrentUser() user: any,
  ) {
    try {
      const result = await this.notificationService.sendNotification(notificationDto);
      return {
        success: true,
        data: result,
        message: 'Notification sent successfully'
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to send notification',
        HttpStatus.BAD_REQUEST
      );
    }
  }

  @Get('notifications')
  async getUserNotifications(
    @CurrentUser() user: any,
    @Query('unreadOnly') unreadOnly?: string,
    @Query('limit') limit?: string,
  ) {
    const result = await this.notificationService.getUserNotifications(
      user.id,
      unreadOnly === 'true',
      limit ? parseInt(limit) : undefined
    );
    return {
      success: true,
      data: result,
      message: 'Notifications retrieved successfully'
    };
  }

  // Summary endpoints
  @Get('summary/student/:studentId')
  async getStudentSummary(
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Query('sectionId') sectionId?: string,
  ) {
    const summary = await this.attendanceService.getAttendanceSummary({
      studentId,
      sectionId
    });
    return {
      success: true,
      data: summary,
      message: 'Student attendance summary retrieved successfully'
    };
  }
}