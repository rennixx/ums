import { Module } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';

// Controllers
import { GradeController } from './controllers/grade.controller';
import { GradeScaleController } from './controllers/simple-grade-scale.controller';
import { GradebookController } from './controllers/gradebook.controller';
import { AcademicIntegrityController } from './controllers/academic-integrity.controller';
import { AnalyticsController } from './controllers/analytics.controller';
import { ExportImportController } from './controllers/export-import.controller';
import { RubricController } from './controllers/rubric.controller';
import { StudentPortalController } from './controllers/student-portal.controller';

// Services
import { GradeScaleService } from './services/grade-scale.service';
import { AssessmentCategoryService } from './services/assessment-category.service';
import { GradeCalculationService } from './services/grade-calculation.service';
import { GradebookService } from './services/gradebook.service';
import { AcademicIntegrityService } from './services/academic-integrity.service';
import { PeerAssessmentService } from './services/peer-assessment.service';
import { AnalyticsService } from './services/analytics.service';
import { ExportImportService } from './services/export-import.service';
import { RubricService } from './services/rubric.service';
import { StudentPortalService } from './services/student-portal.service';

@Module({
  controllers: [
    GradeController,
    GradeScaleController,
    GradebookController,
    AcademicIntegrityController,
    AnalyticsController,
    ExportImportController,
    RubricController,
    StudentPortalController,
  ],
  providers: [
    PrismaService,
    GradeScaleService,
    AssessmentCategoryService,
    GradeCalculationService,
    GradebookService,
    AcademicIntegrityService,
    PeerAssessmentService,
    AnalyticsService,
    ExportImportService,
    RubricService,
    StudentPortalService,
  ],
  exports: [
    GradeScaleService,
    AssessmentCategoryService,
    GradeCalculationService,
    GradebookService,
    AcademicIntegrityService,
    PeerAssessmentService,
    AnalyticsService,
    ExportImportService,
    RubricService,
    StudentPortalService,
  ],
})
export class GradingModule {}