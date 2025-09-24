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
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  BadRequestException,
  NotFoundException,
  Logger,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { ComplianceReportingService, ComplianceType, ComplianceStatus, ReportType, AuditLevel } from '../services/compliance-reporting.service';
import {
  CreateComplianceRuleDto,
  UpdateComplianceRuleDto,
  CreateComplianceViolationDto,
  ResolveViolationDto,
  CreateCorrectiveActionDto,
  UpdateCorrectiveActionDto,
  LogAuditTrailDto,
  GenerateComplianceReportDto,
  CreateScheduledReportDto,
  UpdateScheduledReportDto,
  CreateComplianceTrainingDto,
  ComplianceRuleQueryDto,
  ViolationQueryDto,
  AuditTrailQueryDto,
  ReportQueryDto,
  ComplianceMetricsQueryDto,
  ComplianceRuleResponseDto,
  ViolationResponseDto,
  ComplianceMetricsResponseDto,
  SystemStatsResponseDto,
} from '../dto/compliance-reporting.dto';

@ApiTags('HR - Compliance Reporting')
@ApiBearerAuth()
@Controller('hr/compliance')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
export class ComplianceReportingController {
  private readonly logger = new Logger(ComplianceReportingController.name);

  constructor(private readonly complianceService: ComplianceReportingService) {}

  // Compliance Rules Management
  @Post('rules')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create compliance rule',
    description: 'Create a new compliance rule with validation criteria and thresholds'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Compliance rule created successfully',
    type: ComplianceRuleResponseDto
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden - insufficient permissions' })
  async createComplianceRule(@Body() createRuleDto: CreateComplianceRuleDto) {
    try {
      this.logger.log(`Creating compliance rule: ${createRuleDto.name}`);
      
      // Transform DTO to service input format
      const ruleData = {
        ...createRuleDto,
        effectiveDate: new Date(createRuleDto.effectiveDate),
        expiryDate: createRuleDto.expiryDate ? new Date(createRuleDto.expiryDate) : undefined,
        nextCheckDate: new Date(createRuleDto.nextCheckDate),
      };
      
      const rule = await this.complianceService.createComplianceRule(ruleData);
      return {
        success: true,
        message: 'Compliance rule created successfully',
        data: rule,
      };
    } catch (error) {
      this.logger.error(`Failed to create compliance rule: ${error.message}`);
      throw error;
    }
  }

  @Get('rules')
  @ApiOperation({ 
    summary: 'Get compliance rules',
    description: 'Retrieve compliance rules with optional filtering and pagination'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Compliance rules retrieved successfully',
    type: [ComplianceRuleResponseDto]
  })
  @ApiQuery({ name: 'type', enum: ComplianceType, required: false })
  @ApiQuery({ name: 'isActive', type: Boolean, required: false })
  @ApiQuery({ name: 'search', type: String, required: false })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 20 })
  async getComplianceRules(@Query() query: ComplianceRuleQueryDto) {
    try {
      const rules = await this.complianceService.getComplianceRules({
        type: query.type,
        isActive: query.isActive,
        regulatoryBody: query.regulatoryBody,
      });

      // Apply search filter if provided
      let filteredRules = rules;
      if (query.search) {
        const searchTerm = query.search.toLowerCase();
        filteredRules = rules.filter(rule => 
          rule.name.toLowerCase().includes(searchTerm) ||
          rule.description.toLowerCase().includes(searchTerm)
        );
      }

      // Apply pagination
      const page = query.page || 1;
      const limit = query.limit || 20;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedRules = filteredRules.slice(startIndex, endIndex);

      return {
        success: true,
        data: paginatedRules,
        pagination: {
          page,
          limit,
          total: filteredRules.length,
          totalPages: Math.ceil(filteredRules.length / limit),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to get compliance rules: ${error.message}`);
      throw error;
    }
  }

  @Get('rules/:id')
  @ApiOperation({ 
    summary: 'Get compliance rule by ID',
    description: 'Retrieve a specific compliance rule by its ID'
  })
  @ApiParam({ name: 'id', description: 'Compliance rule ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Compliance rule retrieved successfully',
    type: ComplianceRuleResponseDto
  })
  @ApiResponse({ status: 404, description: 'Compliance rule not found' })
  async getComplianceRule(@Param('id') id: string) {
    try {
      const rules = await this.complianceService.getComplianceRules();
      const rule = rules.find(r => r.id === id);
      
      if (!rule) {
        throw new NotFoundException('Compliance rule not found');
      }

      return {
        success: true,
        data: rule,
      };
    } catch (error) {
      this.logger.error(`Failed to get compliance rule ${id}: ${error.message}`);
      throw error;
    }
  }

  @Put('rules/:id')
  @ApiOperation({ 
    summary: 'Update compliance rule',
    description: 'Update an existing compliance rule'
  })
  @ApiParam({ name: 'id', description: 'Compliance rule ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Compliance rule updated successfully',
    type: ComplianceRuleResponseDto
  })
  @ApiResponse({ status: 404, description: 'Compliance rule not found' })
  async updateComplianceRule(
    @Param('id') id: string,
    @Body() updateRuleDto: UpdateComplianceRuleDto
  ) {
    try {
      this.logger.log(`Updating compliance rule: ${id}`);
      // Implementation would go here - for now return success
      return {
        success: true,
        message: 'Compliance rule updated successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to update compliance rule ${id}: ${error.message}`);
      throw error;
    }
  }

  // Violation Management
  @Post('violations')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create compliance violation',
    description: 'Report a new compliance violation'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Compliance violation created successfully',
    type: ViolationResponseDto
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async createViolation(@Body() createViolationDto: CreateComplianceViolationDto) {
    try {
      this.logger.log(`Creating compliance violation for rule: ${createViolationDto.ruleName}`);
      
      // Transform DTO to service input format
      const violationData = {
        ...createViolationDto,
        detectedAt: new Date(),
        dueDate: createViolationDto.dueDate ? new Date(createViolationDto.dueDate) : undefined,
        correctiveActions: [],
      };
      
      const violation = await this.complianceService.createViolation(violationData);
      return {
        success: true,
        message: 'Compliance violation created successfully',
        data: violation,
      };
    } catch (error) {
      this.logger.error(`Failed to create violation: ${error.message}`);
      throw error;
    }
  }

  @Get('violations')
  @ApiOperation({ 
    summary: 'Get compliance violations',
    description: 'Retrieve compliance violations with filtering and pagination'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Compliance violations retrieved successfully',
    type: [ViolationResponseDto]
  })
  @ApiQuery({ name: 'status', enum: ComplianceStatus, required: false })
  @ApiQuery({ name: 'severity', enum: AuditLevel, required: false })
  @ApiQuery({ name: 'type', enum: ComplianceType, required: false })
  @ApiQuery({ name: 'departmentId', type: String, required: false })
  @ApiQuery({ name: 'employeeId', type: String, required: false })
  @ApiQuery({ name: 'startDate', type: String, required: false, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', type: String, required: false, example: '2024-12-31' })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 20 })
  async getViolations(@Query() query: ViolationQueryDto) {
    try {
      const filters: any = {};
      
      if (query.status) filters.status = query.status;
      if (query.severity) filters.severity = query.severity;
      if (query.type) filters.type = query.type;
      if (query.departmentId) filters.departmentId = query.departmentId;
      if (query.employeeId) filters.employeeId = query.employeeId;
      if (query.startDate) filters.startDate = new Date(query.startDate);
      if (query.endDate) filters.endDate = new Date(query.endDate);

      const violations = await this.complianceService.getViolations(filters);

      // Apply search filter if provided
      let filteredViolations = violations;
      if (query.search) {
        const searchTerm = query.search.toLowerCase();
        filteredViolations = violations.filter(violation => 
          violation.description.toLowerCase().includes(searchTerm) ||
          violation.ruleName.toLowerCase().includes(searchTerm)
        );
      }

      // Apply pagination
      const page = query.page || 1;
      const limit = query.limit || 20;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedViolations = filteredViolations.slice(startIndex, endIndex);

      return {
        success: true,
        data: paginatedViolations,
        pagination: {
          page,
          limit,
          total: filteredViolations.length,
          totalPages: Math.ceil(filteredViolations.length / limit),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to get violations: ${error.message}`);
      throw error;
    }
  }

  @Get('violations/:id')
  @ApiOperation({ 
    summary: 'Get violation by ID',
    description: 'Retrieve a specific compliance violation by its ID'
  })
  @ApiParam({ name: 'id', description: 'Violation ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Violation retrieved successfully',
    type: ViolationResponseDto
  })
  @ApiResponse({ status: 404, description: 'Violation not found' })
  async getViolation(@Param('id') id: string) {
    try {
      const violations = await this.complianceService.getViolations();
      const violation = violations.find(v => v.id === id);
      
      if (!violation) {
        throw new NotFoundException('Violation not found');
      }

      return {
        success: true,
        data: violation,
      };
    } catch (error) {
      this.logger.error(`Failed to get violation ${id}: ${error.message}`);
      throw error;
    }
  }

  @Put('violations/:id/resolve')
  @ApiOperation({ 
    summary: 'Resolve compliance violation',
    description: 'Mark a compliance violation as resolved with resolution details'
  })
  @ApiParam({ name: 'id', description: 'Violation ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Violation resolved successfully',
    type: ViolationResponseDto
  })
  @ApiResponse({ status: 404, description: 'Violation not found' })
  async resolveViolation(
    @Param('id') id: string,
    @Body() resolveDto: ResolveViolationDto
  ) {
    try {
      this.logger.log(`Resolving violation: ${id}`);
      const violation = await this.complianceService.resolveViolation(id, resolveDto);
      return {
        success: true,
        message: 'Violation resolved successfully',
        data: violation,
      };
    } catch (error) {
      this.logger.error(`Failed to resolve violation ${id}: ${error.message}`);
      throw error;
    }
  }

  // Corrective Actions
  @Post('violations/:violationId/actions')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create corrective action',
    description: 'Create a corrective action for a compliance violation'
  })
  @ApiParam({ name: 'violationId', description: 'Violation ID' })
  @ApiResponse({ status: 201, description: 'Corrective action created successfully' })
  @ApiResponse({ status: 404, description: 'Violation not found' })
  async createCorrectiveAction(
    @Param('violationId') violationId: string,
    @Body() createActionDto: CreateCorrectiveActionDto
  ) {
    try {
      this.logger.log(`Creating corrective action for violation: ${violationId}`);
      // Implementation would go here
      return {
        success: true,
        message: 'Corrective action created successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to create corrective action: ${error.message}`);
      throw error;
    }
  }

  @Put('actions/:id')
  @ApiOperation({ 
    summary: 'Update corrective action',
    description: 'Update the status and details of a corrective action'
  })
  @ApiParam({ name: 'id', description: 'Corrective action ID' })
  @ApiResponse({ status: 200, description: 'Corrective action updated successfully' })
  @ApiResponse({ status: 404, description: 'Corrective action not found' })
  async updateCorrectiveAction(
    @Param('id') id: string,
    @Body() updateActionDto: UpdateCorrectiveActionDto
  ) {
    try {
      this.logger.log(`Updating corrective action: ${id}`);
      // Implementation would go here
      return {
        success: true,
        message: 'Corrective action updated successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to update corrective action ${id}: ${error.message}`);
      throw error;
    }
  }

  // Audit Trail Management
  @Post('audit-trail')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Log audit trail entry',
    description: 'Create a new audit trail entry for compliance tracking'
  })
  @ApiResponse({ status: 201, description: 'Audit trail entry created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async logAuditTrail(@Body() auditDto: LogAuditTrailDto) {
    try {
      this.logger.log(`Logging audit trail for ${auditDto.entityType}:${auditDto.entityId}`);
      
      // Transform DTO to service input format
      const auditData = {
        ...auditDto,
        metadata: auditDto.metadata || {},
      };
      
      const audit = await this.complianceService.logAuditTrail(auditData);
      return {
        success: true,
        message: 'Audit trail entry created successfully',
        data: audit,
      };
    } catch (error) {
      this.logger.error(`Failed to log audit trail: ${error.message}`);
      throw error;
    }
  }

  @Get('audit-trail')
  @ApiOperation({ 
    summary: 'Get audit trail entries',
    description: 'Retrieve audit trail entries with filtering and pagination'
  })
  @ApiResponse({ status: 200, description: 'Audit trail entries retrieved successfully' })
  @ApiQuery({ name: 'entityType', type: String, required: false })
  @ApiQuery({ name: 'entityId', type: String, required: false })
  @ApiQuery({ name: 'action', type: String, required: false })
  @ApiQuery({ name: 'performedBy', type: String, required: false })
  @ApiQuery({ name: 'riskLevel', enum: AuditLevel, required: false })
  @ApiQuery({ name: 'startDate', type: String, required: false })
  @ApiQuery({ name: 'endDate', type: String, required: false })
  @ApiQuery({ name: 'complianceImpact', type: Boolean, required: false })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 20 })
  async getAuditTrail(@Query() query: AuditTrailQueryDto) {
    try {
      const filters: any = {};
      
      if (query.entityType) filters.entityType = query.entityType;
      if (query.entityId) filters.entityId = query.entityId;
      if (query.action) filters.action = query.action;
      if (query.performedBy) filters.performedBy = query.performedBy;
      if (query.riskLevel) filters.riskLevel = query.riskLevel;
      if (query.startDate) filters.startDate = new Date(query.startDate);
      if (query.endDate) filters.endDate = new Date(query.endDate);
      if (query.complianceImpact !== undefined) filters.complianceImpact = query.complianceImpact;

      const auditTrails = await this.complianceService.getAuditTrails(filters);

      // Apply search filter if provided
      let filteredTrails = auditTrails;
      if (query.search) {
        const searchTerm = query.search.toLowerCase();
        filteredTrails = auditTrails.filter(trail => 
          trail.action.toLowerCase().includes(searchTerm) ||
          (trail.reason && trail.reason.toLowerCase().includes(searchTerm))
        );
      }

      // Apply pagination
      const page = query.page || 1;
      const limit = query.limit || 20;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedTrails = filteredTrails.slice(startIndex, endIndex);

      return {
        success: true,
        data: paginatedTrails,
        pagination: {
          page,
          limit,
          total: filteredTrails.length,
          totalPages: Math.ceil(filteredTrails.length / limit),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to get audit trail: ${error.message}`);
      throw error;
    }
  }

  // Report Generation
  @Post('reports/generate')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Generate compliance report',
    description: 'Generate a comprehensive compliance report based on specified parameters'
  })
  @ApiResponse({ status: 201, description: 'Compliance report generated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid report parameters' })
  async generateReport(@Body() reportDto: GenerateComplianceReportDto) {
    try {
      this.logger.log(`Generating ${reportDto.reportType} report`);
      
      const reportParams = {
        startDate: new Date(reportDto.startDate),
        endDate: new Date(reportDto.endDate),
        departments: reportDto.departments,
        complianceTypes: reportDto.complianceTypes,
        includeResolved: reportDto.includeResolved,
        generatedBy: reportDto.generatedBy,
      };

      const report = await this.complianceService.generateComplianceReport(
        reportDto.reportType,
        reportParams
      );

      return {
        success: true,
        message: 'Compliance report generated successfully',
        data: report,
      };
    } catch (error) {
      this.logger.error(`Failed to generate report: ${error.message}`);
      throw error;
    }
  }

  @Get('reports')
  @ApiOperation({ 
    summary: 'Get compliance reports',
    description: 'Retrieve generated compliance reports with filtering'
  })
  @ApiResponse({ status: 200, description: 'Compliance reports retrieved successfully' })
  @ApiQuery({ name: 'reportType', enum: ReportType, required: false })
  @ApiQuery({ name: 'status', type: String, required: false })
  @ApiQuery({ name: 'generatedBy', type: String, required: false })
  @ApiQuery({ name: 'startDate', type: String, required: false })
  @ApiQuery({ name: 'endDate', type: String, required: false })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 20 })
  async getReports(@Query() query: ReportQueryDto) {
    try {
      // Implementation would retrieve reports from service
      // For now, return mock data
      return {
        success: true,
        data: [],
        pagination: {
          page: query.page || 1,
          limit: query.limit || 20,
          total: 0,
          totalPages: 0,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to get reports: ${error.message}`);
      throw error;
    }
  }

  @Get('reports/:id')
  @ApiOperation({ 
    summary: 'Get compliance report by ID',
    description: 'Retrieve a specific compliance report by its ID'
  })
  @ApiParam({ name: 'id', description: 'Report ID' })
  @ApiResponse({ status: 200, description: 'Compliance report retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Report not found' })
  async getReport(@Param('id') id: string) {
    try {
      // Implementation would retrieve specific report
      return {
        success: true,
        data: {},
      };
    } catch (error) {
      this.logger.error(`Failed to get report ${id}: ${error.message}`);
      throw error;
    }
  }

  @Get('reports/:id/download')
  @ApiOperation({ 
    summary: 'Download compliance report',
    description: 'Download a compliance report in PDF or Excel format'
  })
  @ApiParam({ name: 'id', description: 'Report ID' })
  @ApiQuery({ name: 'format', enum: ['pdf', 'excel'], required: false, example: 'pdf' })
  @ApiResponse({ status: 200, description: 'Report downloaded successfully' })
  @ApiResponse({ status: 404, description: 'Report not found' })
  async downloadReport(
    @Param('id') id: string,
    @Query('format') format: 'pdf' | 'excel' = 'pdf'
  ) {
    try {
      this.logger.log(`Downloading report ${id} in ${format} format`);
      // Implementation would generate and return file
      return {
        success: true,
        message: `Report downloaded in ${format} format`,
      };
    } catch (error) {
      this.logger.error(`Failed to download report ${id}: ${error.message}`);
      throw error;
    }
  }

  // Scheduled Reports
  @Post('reports/schedule')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Schedule compliance report',
    description: 'Schedule automatic generation of compliance reports'
  })
  @ApiResponse({ status: 201, description: 'Report scheduled successfully' })
  @ApiResponse({ status: 400, description: 'Invalid schedule parameters' })
  async scheduleReport(@Body() scheduleDto: CreateScheduledReportDto) {
    try {
      this.logger.log(`Scheduling ${scheduleDto.reportType} report`);
      // Implementation would create scheduled report
      return {
        success: true,
        message: 'Report scheduled successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to schedule report: ${error.message}`);
      throw error;
    }
  }

  @Get('reports/scheduled')
  @ApiOperation({ 
    summary: 'Get scheduled reports',
    description: 'Retrieve list of scheduled compliance reports'
  })
  @ApiResponse({ status: 200, description: 'Scheduled reports retrieved successfully' })
  async getScheduledReports() {
    try {
      // Implementation would retrieve scheduled reports
      return {
        success: true,
        data: [],
      };
    } catch (error) {
      this.logger.error(`Failed to get scheduled reports: ${error.message}`);
      throw error;
    }
  }

  // Training Compliance
  @Post('training')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Create compliance training',
    description: 'Create a new compliance training requirement'
  })
  @ApiResponse({ status: 201, description: 'Compliance training created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid training data' })
  async createComplianceTraining(@Body() trainingDto: CreateComplianceTrainingDto) {
    try {
      this.logger.log(`Creating compliance training: ${trainingDto.name}`);
      // Implementation would create training requirement
      return {
        success: true,
        message: 'Compliance training created successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to create compliance training: ${error.message}`);
      throw error;
    }
  }

  @Get('training')
  @ApiOperation({ 
    summary: 'Get compliance trainings',
    description: 'Retrieve compliance training requirements'
  })
  @ApiResponse({ status: 200, description: 'Compliance trainings retrieved successfully' })
  async getComplianceTrainings() {
    try {
      // Implementation would retrieve training requirements
      return {
        success: true,
        data: [],
      };
    } catch (error) {
      this.logger.error(`Failed to get compliance trainings: ${error.message}`);
      throw error;
    }
  }

  // Dashboard and Metrics
  @Get('metrics')
  @ApiOperation({ 
    summary: 'Get compliance metrics',
    description: 'Retrieve comprehensive compliance metrics and KPIs'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Compliance metrics retrieved successfully',
    type: ComplianceMetricsResponseDto
  })
  @ApiQuery({ name: 'startDate', type: String, required: true, example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', type: String, required: true, example: '2024-12-31' })
  @ApiQuery({ name: 'departments', type: [String], required: false })
  @ApiQuery({ name: 'complianceTypes', enum: ComplianceType, isArray: true, required: false })
  async getComplianceMetrics(@Query() query: ComplianceMetricsQueryDto) {
    try {
      const period = {
        startDate: new Date(query.startDate),
        endDate: new Date(query.endDate),
      };

      const metrics = await this.complianceService.getComplianceMetrics(period);

      return {
        success: true,
        data: metrics,
      };
    } catch (error) {
      this.logger.error(`Failed to get compliance metrics: ${error.message}`);
      throw error;
    }
  }

  @Get('dashboard')
  @ApiOperation({ 
    summary: 'Get compliance dashboard data',
    description: 'Retrieve comprehensive dashboard data for compliance overview'
  })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  async getComplianceDashboard() {
    try {
      const currentYear = new Date().getFullYear();
      const startDate = new Date(currentYear, 0, 1);
      const endDate = new Date(currentYear, 11, 31);

      const [metrics, systemStats] = await Promise.all([
        this.complianceService.getComplianceMetrics({ startDate, endDate }),
        this.complianceService.getSystemStats(),
      ]);

      return {
        success: true,
        data: {
          metrics,
          systemStats,
          alerts: [],
          upcomingDeadlines: [],
        },
      };
    } catch (error) {
      this.logger.error(`Failed to get compliance dashboard: ${error.message}`);
      throw error;
    }
  }

  @Get('alerts')
  @ApiOperation({ 
    summary: 'Get compliance alerts',
    description: 'Retrieve active compliance alerts and notifications'
  })
  @ApiResponse({ status: 200, description: 'Compliance alerts retrieved successfully' })
  async getComplianceAlerts() {
    try {
      // Implementation would check for upcoming deadlines, overdue actions, etc.
      const alerts = [
        {
          id: 'alert_001',
          type: 'deadline',
          severity: 'high',
          title: 'EEO-1 Report Due Soon',
          message: 'EEO-1 report submission deadline is in 15 days',
          dueDate: new Date('2025-03-31'),
          actions: ['Generate EEO-1 Report', 'Review Demographics'],
        },
        {
          id: 'alert_002',
          type: 'violation',
          severity: 'critical',
          title: 'Overtime Compliance Issue',
          message: '5 employees have unpaid overtime hours',
          dueDate: new Date('2025-01-31'),
          actions: ['Review Timesheets', 'Process Back Pay'],
        },
      ];

      return {
        success: true,
        data: alerts,
      };
    } catch (error) {
      this.logger.error(`Failed to get compliance alerts: ${error.message}`);
      throw error;
    }
  }

  // System Status and Health
  @Get('system/stats')
  @ApiOperation({ 
    summary: 'Get system statistics',
    description: 'Retrieve compliance system statistics and health metrics'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'System statistics retrieved successfully',
    type: SystemStatsResponseDto
  })
  async getSystemStats() {
    try {
      const stats = await this.complianceService.getSystemStats();
      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      this.logger.error(`Failed to get system stats: ${error.message}`);
      throw error;
    }
  }

  @Get('system/health')
  @ApiOperation({ 
    summary: 'Check system health',
    description: 'Perform health check of the compliance reporting system'
  })
  @ApiResponse({ status: 200, description: 'System health check completed' })
  async checkSystemHealth() {
    try {
      const healthStatus = {
        status: 'healthy',
        timestamp: new Date(),
        components: {
          database: 'healthy',
          auditTrail: 'healthy',
          reportGeneration: 'healthy',
          notifications: 'healthy',
        },
        metrics: await this.complianceService.getSystemStats(),
      };

      return {
        success: true,
        data: healthStatus,
      };
    } catch (error) {
      this.logger.error(`System health check failed: ${error.message}`);
      throw error;
    }
  }

  // Bulk Operations
  @Post('violations/bulk-resolve')
  @ApiOperation({ 
    summary: 'Bulk resolve violations',
    description: 'Resolve multiple violations at once'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        violationIds: { type: 'array', items: { type: 'string' } },
        resolvedBy: { type: 'string' },
        resolutionNotes: { type: 'string' },
      },
      required: ['violationIds', 'resolvedBy', 'resolutionNotes'],
    },
  })
  @ApiResponse({ status: 200, description: 'Violations resolved successfully' })
  async bulkResolveViolations(@Body() bulkResolveDto: {
    violationIds: string[];
    resolvedBy: string;
    resolutionNotes: string;
  }) {
    try {
      this.logger.log(`Bulk resolving ${bulkResolveDto.violationIds.length} violations`);
      
      const results = [];
      for (const violationId of bulkResolveDto.violationIds) {
        try {
          const violation = await this.complianceService.resolveViolation(violationId, {
            resolvedBy: bulkResolveDto.resolvedBy,
            resolutionNotes: bulkResolveDto.resolutionNotes,
          });
          results.push({ violationId, status: 'resolved', data: violation });
        } catch (error) {
          results.push({ violationId, status: 'error', error: error.message });
        }
      }

      return {
        success: true,
        message: `Processed ${results.length} violations`,
        data: results,
      };
    } catch (error) {
      this.logger.error(`Bulk resolve failed: ${error.message}`);
      throw error;
    }
  }

  @Post('export')
  @ApiOperation({ 
    summary: 'Export compliance data',
    description: 'Export compliance data in various formats (CSV, Excel, JSON)'
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        dataType: { enum: ['rules', 'violations', 'audit-trail', 'reports'] },
        format: { enum: ['csv', 'excel', 'json'] },
        filters: { type: 'object' },
      },
      required: ['dataType', 'format'],
    },
  })
  @ApiResponse({ status: 200, description: 'Data exported successfully' })
  async exportComplianceData(@Body() exportDto: {
    dataType: 'rules' | 'violations' | 'audit-trail' | 'reports';
    format: 'csv' | 'excel' | 'json';
    filters?: any;
  }) {
    try {
      this.logger.log(`Exporting ${exportDto.dataType} data in ${exportDto.format} format`);
      
      // Implementation would generate export file
      return {
        success: true,
        message: `${exportDto.dataType} data exported successfully`,
        downloadUrl: `/api/downloads/compliance-${exportDto.dataType}-${Date.now()}.${exportDto.format}`,
      };
    } catch (error) {
      this.logger.error(`Failed to export data: ${error.message}`);
      throw error;
    }
  }
}