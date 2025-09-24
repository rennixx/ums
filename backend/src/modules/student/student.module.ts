import { Module } from '@nestjs/common';
import { StudentController } from './student.controller';
import { StudentService } from './student.service';
import { ImportExportService } from './services/import-export.service';
import { TranscriptService } from './services/transcript.service';
import { PrismaService } from '../../config/prisma.service';
import { AuditService } from '../audit/audit.service';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Module({
  controllers: [StudentController],
  providers: [
    StudentService,
    ImportExportService,
    TranscriptService,
    PrismaService,
    AuditService,
    ConfigService,
    EventEmitter2,
  ],
  exports: [StudentService, ImportExportService, TranscriptService],
})
export class StudentModule {}