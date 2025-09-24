import {
  Controller,
  Post,
  Body,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { BenefitsAdministrationService } from '../services/benefits-administration.service';
import {
  CreateBenefitPlanDto,
  EnrollEmployeeDto,
  WaiveBenefitDto,
  ProcessQualifyingEventDto,
  CreateOpenEnrollmentDto,
  BenefitStatementRequestDto,
} from '../dto/benefits-administration.dto';

@ApiTags('HR - Benefits Administration')
@Controller('hr/benefits')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class BenefitsAdministrationController {
  constructor(
    private readonly benefitsService: BenefitsAdministrationService,
  ) {}

  @Post('plans')
  @Roles('hr_admin', 'benefits_admin', 'super_admin')
  @ApiOperation({ summary: 'Create a new benefit plan' })
  @ApiResponse({ status: 201, description: 'Benefit plan created successfully' })
  async createBenefitPlan(@Body(ValidationPipe) createBenefitPlanDto: CreateBenefitPlanDto) {
    const planData = {
      name: createBenefitPlanDto.name,
      description: createBenefitPlanDto.description,
      type: createBenefitPlanDto.type as any, // Convert BenefitType to BenefitPlanType
      providerId: createBenefitPlanDto.providerId,
      planDetails: {
        summary: createBenefitPlanDto.summary || '',
        benefits: createBenefitPlanDto.benefits || [],
        exclusions: createBenefitPlanDto.exclusions || [],
        limitations: createBenefitPlanDto.limitations || []
      },
      coverageLevels: [], // Will be populated with default coverage levels
      eligibilityRules: [], // Will be populated with default eligibility rules
      costSharing: {
        employerContributionPercentage: createBenefitPlanDto.employerContributionPct || 0,
        employeeContributionPercentage: createBenefitPlanDto.employeeContributionPct || 100
      },
      effectiveDate: new Date(createBenefitPlanDto.effectiveDate),
      planYear: createBenefitPlanDto.planYear,
      createdBy: 'system' // Default value since DTO doesn't have this field
    };
    return this.benefitsService.createBenefitPlan(planData);
  }

  @Post('enroll')
  @Roles('hr_admin', 'benefits_admin', 'employee', 'super_admin')
  @ApiOperation({ summary: 'Enroll employee in benefit plan' })
  @ApiResponse({ status: 201, description: 'Employee enrolled successfully' })
  async enrollEmployee(@Body(ValidationPipe) enrollEmployeeDto: EnrollEmployeeDto) {
    const enrollmentData: any = {
      employeeId: enrollEmployeeDto.employeeId,
      benefitPlanId: enrollEmployeeDto.benefitPlanId,
      coverageLevel: enrollEmployeeDto.coverageLevel,
      enrollmentPeriodId: enrollEmployeeDto.enrollmentPeriodId,
      enrolledBy: enrollEmployeeDto.enrolledBy
    };

    // Only add optional fields if they exist
    if (enrollEmployeeDto.dependents?.length) {
      enrollmentData.dependents = enrollEmployeeDto.dependents;
    }
    if (enrollEmployeeDto.beneficiaries?.length) {
      enrollmentData.beneficiaries = enrollEmployeeDto.beneficiaries;
    }
    if (enrollEmployeeDto.elections?.length) {
      enrollmentData.elections = enrollEmployeeDto.elections.map(election => ({
        ...election,
        effectiveDate: new Date(election.effectiveDate)
      }));
    }

    return this.benefitsService.enrollEmployee(enrollmentData);
  }

  @Post('waive')
  @Roles('hr_admin', 'benefits_admin', 'employee', 'super_admin')
  @ApiOperation({ summary: 'Waive benefit for employee' })
  @ApiResponse({ status: 201, description: 'Benefit waived successfully' })
  async waiveBenefit(@Body(ValidationPipe) waiveBenefitDto: WaiveBenefitDto) {
    const waiveData = {
      employeeId: waiveBenefitDto.employeeId,
      benefitPlanId: waiveBenefitDto.benefitPlanId,
      enrollmentPeriodId: waiveBenefitDto.enrollmentPeriodId,
      reason: waiveBenefitDto.reason,
      otherCoverageSource: waiveBenefitDto.otherCoverageSource,
      waiverCredit: waiveBenefitDto.waiverCredit,
      waivedBy: waiveBenefitDto.waivedBy
    };
    return this.benefitsService.waiveBenefit(waiveData);
  }

  @Post('qualifying-events')
  @Roles('hr_admin', 'benefits_admin', 'super_admin')
  @ApiOperation({ summary: 'Process qualifying life event' })
  @ApiResponse({ status: 201, description: 'Qualifying event processed successfully' })
  async processQualifyingEvent(@Body(ValidationPipe) processQualifyingEventDto: ProcessQualifyingEventDto) {
    const eventData = {
      employeeId: processQualifyingEventDto.employeeId,
      eventType: processQualifyingEventDto.eventType as any, // Type conversion
      eventDate: processQualifyingEventDto.eventDate,
      description: processQualifyingEventDto.description,
      supportingDocuments: processQualifyingEventDto.supportingDocuments,
      processedBy: processQualifyingEventDto.processedBy
    };
    return this.benefitsService.processQualifyingEvent(eventData);
  }

  @Post('open-enrollment')
  @Roles('hr_admin', 'benefits_admin', 'super_admin')
  @ApiOperation({ summary: 'Create open enrollment period' })
  @ApiResponse({ status: 201, description: 'Open enrollment period created successfully' })
  async createOpenEnrollment(@Body(ValidationPipe) createOpenEnrollmentDto: CreateOpenEnrollmentDto) {
    const openEnrollmentData = {
      year: createOpenEnrollmentDto.year,
      name: createOpenEnrollmentDto.name,
      startDate: createOpenEnrollmentDto.startDate,
      endDate: createOpenEnrollmentDto.endDate,
      effectiveDate: createOpenEnrollmentDto.effectiveDate,
      description: createOpenEnrollmentDto.description,
      eligiblePlans: createOpenEnrollmentDto.eligiblePlans,
      createdBy: createOpenEnrollmentDto.createdBy
    };
    return this.benefitsService.createOpenEnrollment(openEnrollmentData);
  }

  @Post('statements/generate')
  @Roles('hr_admin', 'benefits_admin', 'employee', 'super_admin')
  @ApiOperation({ summary: 'Generate benefit statement' })
  @ApiResponse({ status: 201, description: 'Benefit statement generated successfully' })
  async generateBenefitStatement(@Body(ValidationPipe) benefitStatementDto: BenefitStatementRequestDto) {
    return this.benefitsService.generateBenefitStatement(
      benefitStatementDto.employeeId,
      benefitStatementDto.statementYear
    );
  }
}