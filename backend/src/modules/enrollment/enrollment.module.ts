import { Module } from '@nestjs/common';
import { PrismaService } from '../../shared/services/prisma.service';
import { EnrollmentService } from './services/enrollment-core.service';
import { EnrollmentValidationService } from './services/enrollment-validation.service';
import { EnrollmentCartService } from './services/enrollment-cart.service';
import { ScheduleConflictService } from './services/schedule-conflict.service';
import { EnhancedValidationService } from './services/enhanced-validation.service';
import { EnrollmentController } from './controllers/enrollment-main.controller';

@Module({
  controllers: [EnrollmentController],
  providers: [
    PrismaService,
    EnrollmentService,
    EnrollmentValidationService,
    EnrollmentCartService,
    ScheduleConflictService,
    EnhancedValidationService,
  ],
  exports: [
    EnrollmentService,
    EnrollmentValidationService,
    EnrollmentCartService,
    ScheduleConflictService,
    EnhancedValidationService,
  ],
})
export class EnrollmentModule {}