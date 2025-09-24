import { Module } from '@nestjs/common';
import { PrismaModule } from '../../config/prisma.module';

// Services
import { AttendanceService } from './services/attendance.service';
import { AttendanceSessionService } from './services/attendance-session.service';
import { AttendancePolicyService } from './services/attendance-policy.service';
import { QRCodeService } from './services/qr-code.service';
import { GeofencingService } from './services/geofencing.service';
import { AttendanceAnalyticsService } from './services/attendance-analytics.service';
import { AttendanceNotificationService } from './services/attendance-notification.service';

// Controllers
import { AttendanceController } from './controllers/attendance.controller';

@Module({
  imports: [PrismaModule],
  controllers: [AttendanceController],
  providers: [
    // Core Services
    AttendanceService,
    AttendanceSessionService,
    AttendancePolicyService,
    
    // Advanced Features
    QRCodeService,
    GeofencingService,
    AttendanceAnalyticsService,
    AttendanceNotificationService,
  ],
  exports: [
    // Export services for use in other modules
    AttendanceService,
    AttendanceSessionService,
    AttendancePolicyService,
    QRCodeService,
    GeofencingService,
    AttendanceAnalyticsService,
    AttendanceNotificationService,
  ],
})
export class AttendanceModule {}