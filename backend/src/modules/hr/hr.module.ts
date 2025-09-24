import { Module } from '@nestjs/common';

// Services
import { EmployeeInformationService } from './services/employee-information.service';
import { AutomatedPayrollService } from './services/automated-payroll.service';
import { BenefitsAdministrationService } from './services/benefits-administration.service';
import { TimeAttendanceService } from './services/time-attendance.service';
import { PerformanceReviewService } from './services/performance-review.service';
import { LeaveManagementService } from './services/leave-management.service';
import { ComplianceReportingService } from './services/compliance-reporting.service';
import { HrAnalyticsService } from './services/hr-analytics.service';

// Controllers
import { EmployeeInformationController } from './controllers/employee-information.controller';
import { AutomatedPayrollController } from './controllers/automated-payroll.controller';
import { BenefitsAdministrationController } from './controllers/benefits-administration.controller';
import { TimeAttendanceController } from './controllers/time-attendance.controller';
import { PerformanceReviewController } from './controllers/performance-review.controller';
import { LeaveManagementController } from './controllers/leave-management.controller';
import { ComplianceReportingController } from './controllers/compliance-reporting.controller';
import { HrAnalyticsController } from './controllers/hr-analytics.controller';

@Module({
  imports: [
    // Add any required modules here (e.g., TypeORM, Mongoose, etc.)
  ],
  controllers: [
    EmployeeInformationController,
    AutomatedPayrollController,
    BenefitsAdministrationController,
    TimeAttendanceController,
    PerformanceReviewController,
    LeaveManagementController,
    ComplianceReportingController,
    HrAnalyticsController,
  ],
  providers: [
    EmployeeInformationService,
    AutomatedPayrollService,
    BenefitsAdministrationService,
    TimeAttendanceService,
    PerformanceReviewService,
    LeaveManagementService,
    ComplianceReportingService,
    HrAnalyticsService,
  ],
  exports: [
    EmployeeInformationService,
    AutomatedPayrollService,
    BenefitsAdministrationService,
    TimeAttendanceService,
    PerformanceReviewService,
    LeaveManagementService,
    ComplianceReportingService,
    HrAnalyticsService,
  ],
})
export class HrModule {}