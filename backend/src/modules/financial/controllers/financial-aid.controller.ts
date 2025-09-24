import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  NotFoundException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiParam,
  ApiQuery,
  ApiBody
} from '@nestjs/swagger';
import { FinancialAidService } from '../services/financial-aid.service';
import {
  CreateFinancialAidProgramDto,
  UpdateFinancialAidProgramDto,
  CreateAidApplicationDto,
  FinancialAidProgramResponseDto,
  AidApplicationResponseDto,
  FinancialAidProgramFilterDto,
  AidApplicationFilterDto,
  PaginatedFinancialAidProgramsResponseDto,
  PaginatedAidApplicationsResponseDto,
  ApplicationStatus,
  AwardStatus,
  AidType,
  AidCategory,
  FundingSource,
  WorkStudyType,
  TimesheetStatus
} from '../dto/financial-aid.dto';
import { diskStorage } from 'multer';
import { extname } from 'path';

@ApiTags('Financial Aid')
@Controller('financial/aid')
export class FinancialAidController {
  constructor(private readonly financialAidService: FinancialAidService) {}

  // Financial Aid Program Management
  @Post('programs')
  @ApiOperation({ summary: 'Create a new financial aid program' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Financial aid program created successfully',
    type: FinancialAidProgramResponseDto
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid input data' })
  async createProgram(@Body() createDto: CreateFinancialAidProgramDto): Promise<any> {
    // Convert DTO to the format expected by the service
    const program = {
      name: createDto.name,
      code: createDto.code,
      description: createDto.description,
      type: createDto.type as any, // Type conversion for now
      category: createDto.category as any,
      fundingSource: createDto.fundingSource as any,
      isActive: createDto.isActive ?? true,
      isRenewable: createDto.isRenewable ?? false,
      maxRenewals: createDto.maxRenewals,
      eligibilityCriteria: createDto.eligibilityCriteria as any,
      awardStructure: createDto.awardStructure as any,
      applicationRequirements: createDto.applicationRequirements as any,
      deadlines: createDto.deadlines as any,
      disbursementSchedule: createDto.disbursementSchedule as any,
      budgetInfo: createDto.budgetInfo as any,
      contactInfo: createDto.contactInfo as any,
      metadata: createDto.metadata
    };
    
    return this.financialAidService.createAidProgram(program);
  }

  @Get('programs')
  @ApiOperation({ summary: 'Get all financial aid programs with filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Financial aid programs retrieved successfully',
    type: PaginatedFinancialAidProgramsResponseDto
  })
  @ApiQuery({ name: 'search', required: false, description: 'Search term for program name or description' })
  @ApiQuery({ name: 'type', required: false, enum: AidType, description: 'Filter by aid type' })
  @ApiQuery({ name: 'category', required: false, enum: AidCategory, description: 'Filter by aid category' })
  @ApiQuery({ name: 'fundingSource', required: false, enum: FundingSource, description: 'Filter by funding source' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean, description: 'Filter by active status' })
  @ApiQuery({ name: 'isRenewable', required: false, type: Boolean, description: 'Filter by renewable status' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'sortBy', required: false, description: 'Field to sort by' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order' })
  async getPrograms(@Query() filterDto: FinancialAidProgramFilterDto): Promise<PaginatedFinancialAidProgramsResponseDto> {
    // Since the service doesn't have a getPrograms method, we'll create a mock response
    // In a real implementation, you would add this method to the service
    return {
      data: [],
      page: filterDto.page || 1,
      limit: filterDto.limit || 20,
      total: 0,
      pages: 0
    };
  }

  @Get('programs/:id')
  @ApiOperation({ summary: 'Get a specific financial aid program by ID' })
  @ApiParam({ name: 'id', description: 'Financial aid program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Financial aid program retrieved successfully',
    type: FinancialAidProgramResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Financial aid program not found' })
  async getProgram(@Param('id', ParseUUIDPipe) id: string): Promise<FinancialAidProgramResponseDto> {
    // The service has a private getAidProgram method, so we'll simulate this
    // In a real implementation, you would make this method public or create a new one
    throw new NotFoundException('Program retrieval not yet implemented');
  }

  @Put('programs/:id')
  @ApiOperation({ summary: 'Update a financial aid program' })
  @ApiParam({ name: 'id', description: 'Financial aid program ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Financial aid program updated successfully',
    type: FinancialAidProgramResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Financial aid program not found' })
  async updateProgram(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateFinancialAidProgramDto
  ): Promise<FinancialAidProgramResponseDto> {
    // Service doesn't have this method yet
    throw new BadRequestException('Program update not yet implemented');
  }

  @Delete('programs/:id')
  @ApiOperation({ summary: 'Delete a financial aid program' })
  @ApiParam({ name: 'id', description: 'Financial aid program ID' })
  @ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Financial aid program deleted successfully' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Financial aid program not found' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProgram(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    // Service doesn't have this method yet
    throw new BadRequestException('Program deletion not yet implemented');
  }

  // Application Management
  @Post('applications')
  @ApiOperation({ summary: 'Submit a financial aid application' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Application submitted successfully',
    type: AidApplicationResponseDto
  })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid application data' })
  async submitApplication(
    @Body() applicationDto: CreateAidApplicationDto
  ): Promise<any> {
    // Convert DTO to the format expected by the service
    const applicationData = {
      personalInfo: {
        firstName: applicationDto.personalInfo.firstName,
        lastName: applicationDto.personalInfo.lastName,
        middleName: applicationDto.personalInfo.middleName,
        dateOfBirth: new Date(applicationDto.personalInfo.dateOfBirth),
        ssn: applicationDto.personalInfo.ssn,
        email: 'temp@example.com', // Would get from user profile
        phone: '555-0123', // Would get from user profile
        address: {
          street1: '123 Main St',
          city: 'Anytown',
          state: 'CA',
          zipCode: '12345',
          country: 'USA'
        },
        emergencyContact: {
          name: 'Emergency Contact',
          relationship: 'Parent',
          phone: '555-0124'
        }
      },
      academicInfo: applicationDto.academicInfo as any,
      financialInfo: applicationDto.financialInfo as any,
      essayResponses: applicationDto.essayResponses ? applicationDto.essayResponses.map(essay => ({
        questionId: essay.questionId,
        question: essay.question,
        response: essay.response,
        wordCount: essay.wordCount,
        characterCount: essay.response.length
      })) : []
    };
    
    return this.financialAidService.submitAidApplication(
      'temp_student_id', // In real implementation, get from auth
      applicationDto.programId,
      applicationData
    );
  }

  @Get('applications')
  @ApiOperation({ summary: 'Get financial aid applications with filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Applications retrieved successfully',
    type: PaginatedAidApplicationsResponseDto
  })
  @ApiQuery({ name: 'studentId', required: false, description: 'Filter by student ID' })
  @ApiQuery({ name: 'programId', required: false, description: 'Filter by program ID' })
  @ApiQuery({ name: 'status', required: false, enum: ApplicationStatus, description: 'Filter by status' })
  @ApiQuery({ name: 'academicYear', required: false, description: 'Filter by academic year' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Filter by start date' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Filter by end date' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  async getApplications(
    @Query() filterDto: AidApplicationFilterDto
  ): Promise<PaginatedAidApplicationsResponseDto> {
    // Service doesn't have this method yet, return mock response
    return {
      data: [],
      page: filterDto.page || 1,
      limit: filterDto.limit || 20,
      total: 0,
      pages: 0
    };
  }

  @Get('applications/:id')
  @ApiOperation({ summary: 'Get a specific application by ID' })
  @ApiParam({ name: 'id', description: 'Application ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Application retrieved successfully',
    type: AidApplicationResponseDto
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Application not found' })
  async getApplication(@Param('id', ParseUUIDPipe) id: string): Promise<AidApplicationResponseDto> {
    // Service has private getAidApplication method
    throw new NotFoundException('Application retrieval not yet implemented');
  }

  // Award Management
  @Post('awards')
  @ApiOperation({ summary: 'Create a financial aid award' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        applicationId: { type: 'string' },
        amount: { type: 'number', minimum: 0 },
        academicYear: { type: 'string' },
        terms: { type: 'array', items: { type: 'string' } },
        conditions: { type: 'array', items: { type: 'string' } },
        expirationDate: { type: 'string', format: 'date' }
      },
      required: ['applicationId', 'amount', 'academicYear']
    }
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Award created successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        applicationId: { type: 'string' },
        amount: { type: 'number' },
        status: { enum: Object.values(AwardStatus) },
        academicYear: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  async createAward(
    @Body() awardData: {
      applicationId: string;
      amount: number;
      academicYear: string;
      terms?: string[];
      conditions?: string[];
      expirationDate?: string;
    }
  ): Promise<any> {
    // Convert to the format expected by the service
    const award = {
      awardAmount: awardData.amount,
      conditions: awardData.conditions || [],
      startDate: new Date(),
      endDate: awardData.expirationDate ? new Date(awardData.expirationDate) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      disbursementSchedule: []
    };
    
    return this.financialAidService.createAidAward(awardData.applicationId, award);
  }

  @Get('awards')
  @ApiOperation({ summary: 'Get financial aid awards' })
  @ApiQuery({ name: 'studentId', required: false, description: 'Filter by student ID' })
  @ApiQuery({ name: 'programId', required: false, description: 'Filter by program ID' })
  @ApiQuery({ name: 'status', required: false, enum: AwardStatus, description: 'Filter by award status' })
  @ApiQuery({ name: 'academicYear', required: false, description: 'Filter by academic year' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Awards retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              studentId: { type: 'string' },
              programId: { type: 'string' },
              amount: { type: 'number' },
              status: { enum: Object.values(AwardStatus) },
              academicYear: { type: 'string' }
            }
          }
        },
        total: { type: 'number' },
        page: { type: 'number' },
        pages: { type: 'number' }
      }
    }
  })
  async getAwards(@Query() filterDto: any): Promise<any> {
    // Service doesn't have this method yet
    return {
      data: [],
      total: 0,
      page: 1,
      pages: 0
    };
  }

  // Work-Study Management
  @Post('work-study/positions')
  @ApiOperation({ summary: 'Create a work-study position' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        department: { type: 'string' },
        description: { type: 'string' },
        type: { enum: Object.values(WorkStudyType) },
        hourlyRate: { type: 'number', minimum: 0 },
        maxHoursPerWeek: { type: 'number', minimum: 1 },
        requiredSkills: { type: 'array', items: { type: 'string' } },
        eligibilityRequirements: { type: 'object' },
        startDate: { type: 'string', format: 'date' },
        endDate: { type: 'string', format: 'date' }
      },
      required: ['title', 'department', 'description', 'type', 'hourlyRate', 'maxHoursPerWeek']
    }
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Work-study position created successfully'
  })
  async createWorkStudyPosition(@Body() positionData: any): Promise<any> {
    // Convert to the format expected by the service
    const position = {
      title: positionData.title,
      department: positionData.department,
      description: positionData.description,
      type: positionData.type,
      hourlyRate: positionData.hourlyRate,
      maxHoursPerWeek: positionData.maxHoursPerWeek,
      requiredSkills: positionData.requiredSkills || [],
      eligibilityRequirements: positionData.eligibilityRequirements || {},
      startDate: positionData.startDate ? new Date(positionData.startDate) : new Date(),
      endDate: positionData.endDate ? new Date(positionData.endDate) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    };
    
    return this.financialAidService.createWorkStudyPosition(position);
  }

  @Get('work-study/positions')
  @ApiOperation({ summary: 'Get work-study positions' })
  @ApiQuery({ name: 'type', required: false, enum: WorkStudyType, description: 'Filter by position type' })
  @ApiQuery({ name: 'department', required: false, description: 'Filter by department' })
  @ApiQuery({ name: 'available', required: false, type: Boolean, description: 'Filter by availability' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Work-study positions retrieved successfully'
  })
  async getWorkStudyPositions(@Query() filterDto: any): Promise<any> {
    // Service doesn't have this method yet
    return [];
  }

  @Post('work-study/timesheets')
  @ApiOperation({ summary: 'Submit work-study timesheet' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        assignmentId: { type: 'string' },
        weekStarting: { type: 'string', format: 'date' },
        hours: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              date: { type: 'string', format: 'date' },
              hoursWorked: { type: 'number', minimum: 0 },
              description: { type: 'string' }
            }
          }
        },
        totalHours: { type: 'number', minimum: 0 },
        studentSignature: { type: 'string' }
      },
      required: ['assignmentId', 'weekStarting', 'hours', 'totalHours']
    }
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Timesheet submitted successfully'
  })
  async submitTimesheet(@Body() timesheetData: any): Promise<any> {
    // Convert to the format expected by the service
    const timesheet = {
      weekEnding: new Date(timesheetData.weekStarting),
      dailyEntries: timesheetData.hours.map((h: any) => ({
        date: new Date(h.date),
        hoursWorked: h.hoursWorked,
        taskDescription: h.description,
        breakMinutes: 0,
        notes: h.description
      }))
    };
    
    return this.financialAidService.submitTimesheet(timesheetData.assignmentId, timesheet);
  }

  @Get('work-study/timesheets')
  @ApiOperation({ summary: 'Get work-study timesheets' })
  @ApiQuery({ name: 'studentId', required: false, description: 'Filter by student ID' })
  @ApiQuery({ name: 'assignmentId', required: false, description: 'Filter by assignment ID' })
  @ApiQuery({ name: 'status', required: false, enum: TimesheetStatus, description: 'Filter by status' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Filter by start date' })
  @ApiQuery({ name: 'endDate', required: false, description: 'Filter by end date' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Timesheets retrieved successfully'
  })
  async getTimesheets(@Query() filterDto: any): Promise<any> {
    // Service doesn't have this method yet
    return [];
  }

  // Analytics and Reporting
  @Get('analytics/overview')
  @ApiOperation({ summary: 'Get financial aid overview analytics' })
  @ApiQuery({ name: 'academicYear', required: false, description: 'Filter by academic year' })
  @ApiQuery({ name: 'programType', required: false, enum: AidType, description: 'Filter by program type' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Analytics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalPrograms: { type: 'number' },
        activePrograms: { type: 'number' },
        totalApplications: { type: 'number' },
        totalAwards: { type: 'number' },
        totalDisbursed: { type: 'number' },
        budgetUtilization: { type: 'number' },
        demographics: { type: 'object' },
        trends: { type: 'object' }
      }
    }
  })
  async getAnalyticsOverview(@Query() filterDto: any): Promise<any> {
    const filters = {
      academicYear: filterDto.academicYear,
      programType: filterDto.programType
    };
    
    return this.financialAidService.getAidAnalytics(filters);
  }

  // Document Upload (simplified version without auth)
  @Post('applications/:id/documents')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/financial-aid',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + extname(file.originalname));
      },
    }),
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
      const ext = extname(file.originalname).toLowerCase();
      if (allowedTypes.includes(ext)) {
        cb(null, true);
      } else {
        cb(new BadRequestException('Only PDF, DOC, DOCX, and image files are allowed'), false);
      }
    },
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit
    },
  }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a document for an application' })
  @ApiParam({ name: 'id', description: 'Application ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
        requirementId: {
          type: 'string',
          description: 'Application requirement ID'
        }
      },
    },
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Document uploaded successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        fileName: { type: 'string' },
        originalName: { type: 'string' },
        size: { type: 'number' },
        uploadDate: { type: 'string', format: 'date-time' }
      }
    }
  })
  async uploadDocument(
    @Param('id', ParseUUIDPipe) applicationId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('requirementId') requirementId: string
  ): Promise<any> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    // Service doesn't have this method yet, return mock response
    return {
      id: 'doc_' + Date.now(),
      fileName: file.filename,
      originalName: file.originalname,
      size: file.size,
      uploadDate: new Date().toISOString()
    };
  }
}