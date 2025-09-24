import { Module } from '@nestjs/common';
import { PrismaModule } from '../../config/prisma.module';
import { SchedulingController } from './controllers/scheduling.controller';
import { AdvancedSchedulingController } from './controllers/advanced-scheduling.controller';
import { TimeSlotService } from './services/time-slot.service';
import { RoomService } from './services/room.service';
import { ScheduleBlockService } from './services/schedule-block.service';
import { TimetableGenerationService } from './services/timetable-generation.service';
import { ConflictDetectionService } from './services/conflict-detection.service';
import { ScheduleExportService } from './services/advanced/schedule-export.service';
import { NotificationService } from './services/advanced/notification.service';
import { CalendarIntegrationService } from './services/advanced/calendar-integration.service';

@Module({
  imports: [PrismaModule],
  controllers: [SchedulingController, AdvancedSchedulingController],
  providers: [
    TimeSlotService,
    RoomService,
    ScheduleBlockService,
    TimetableGenerationService,
    ConflictDetectionService,
    ScheduleExportService,
    NotificationService,
    CalendarIntegrationService,
  ],
  exports: [
    TimeSlotService,
    RoomService,
    ScheduleBlockService,
    TimetableGenerationService,
    ConflictDetectionService,
    ScheduleExportService,
    NotificationService,
    CalendarIntegrationService,
  ],
})
export class SchedulingModule {}