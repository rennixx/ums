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
  ValidationPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  NotFoundException,
  ForbiddenException
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiConsumes,
  ApiBearerAuth,
  ApiSecurity
} from '@nestjs/swagger';

import { EmployeeInformationService } from '../services/employee-information.service';
import {
  CreateEmployeeDto,
  UpdateEmployeeDto,
  EmergencyContactDto,
  EmployeeDocumentDto,
  CreateDepartmentDto,
  TerminateEmployeeDto,
  EmployeeSearchDto,
  EmployeeNoteDto,
  EmployeeResponseDto,
  EmployeeSearchResponseDto,
  DepartmentResponseDto,
  OrganizationChartResponseDto,
  PersonalInformationDto,
  EmploymentInformationDto
} from '../dto/employee-information.dto';

// Mock interfaces for auth and permissions
interface User {
  id: string;
  email: string;
  roles: string[];
  permissions: string[];
}

interface AuthGuard {
  canActivate(context: any): boolean;
}

interface RolesGuard {
  canActivate(context: any): boolean;
}

// Mock decorators - replace with actual auth implementation
const JwtAuthGuard = class {}; // Mock class for auth guard
const RoleGuard = (...roles: string[]): any => (target: any, propertyName: string, descriptor: PropertyDescriptor) => descriptor;
const CurrentUser = (): any => (target: any, propertyName: string, parameterIndex: number) => {};
const Permissions = (...permissions: string[]): any => (target: any, propertyName: string, descriptor: PropertyDescriptor) => descriptor;

@ApiTags('Employee Information')
@ApiBearerAuth()
@Controller('hr/employees')
@UseGuards(JwtAuthGuard)
export class EmployeeInformationController {
  constructor(
    private readonly employeeInformationService: EmployeeInformationService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create new employee',
    description: 'Create a new employee record with personal, employment, and contact information'
  })
  @ApiBody({ type: CreateEmployeeDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Employee created successfully',
    type: EmployeeResponseDto
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid employee data provided'
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Insufficient permissions to create employee'
  })
  @RoleGuard('hr_admin', 'hr_manager')
  @Permissions('employee:create')
  async createEmployee(
    @Body(ValidationPipe) createEmployeeDto: CreateEmployeeDto,
    @CurrentUser() user: User
  ): Promise<EmployeeResponseDto> {
    try {
      const employee = await this.employeeInformationService.createEmployee({
        personalInfo: this.convertPersonalInfoDto(createEmployeeDto.personalInfo),
        employmentInfo: this.convertEmploymentInfoDto(createEmployeeDto.employmentInfo),
        contactInfo: createEmployeeDto.contactInfo,
        createdBy: user.id
      });

      return this.mapToEmployeeResponse(employee);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Failed to create employee: ${error.message}`);
    }
  }

  @Get()
  @ApiOperation({
    summary: 'Search employees',
    description: 'Search and filter employees with pagination support'
  })
  @ApiQuery({ type: EmployeeSearchDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee search results',
    type: EmployeeSearchResponseDto
  })
  @Permissions('employee:read')
  async searchEmployees(
    @Query(new ValidationPipe({ transform: true, whitelist: true })) searchDto: EmployeeSearchDto,
    @CurrentUser() user: User
  ): Promise<EmployeeSearchResponseDto> {
    try {
      const criteria = {
        query: searchDto.query,
        department: searchDto.department,
        status: searchDto.status,
        type: searchDto.type,
        category: searchDto.category,
        location: searchDto.location,
        supervisor: searchDto.supervisor,
        hireDate: searchDto.hireDateStart || searchDto.hireDateEnd ? {
          start: searchDto.hireDateStart ? new Date(searchDto.hireDateStart) : undefined,
          end: searchDto.hireDateEnd ? new Date(searchDto.hireDateEnd) : undefined
        } : undefined,
        limit: searchDto.limit || 50,
        offset: searchDto.offset || 0
      };

      const result = await this.employeeInformationService.searchEmployees(criteria);

      return {
        employees: result.employees.map(emp => this.mapToEmployeeResponse(emp)),
        total: result.total,
        summary: result.summary
      };
    } catch (error) {
      throw new BadRequestException(`Employee search failed: ${error.message}`);
    }
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get employee by ID',
    description: 'Retrieve detailed employee information by employee ID'
  })
  @ApiParam({ name: 'id', description: 'Employee ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee information retrieved',
    type: EmployeeResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found'
  })
  @Permissions('employee:read')
  async getEmployee(
    @Param('id', ParseUUIDPipe) employeeId: string,
    @CurrentUser() user: User
  ): Promise<EmployeeResponseDto> {
    try {
      const employee = await this.employeeInformationService.getEmployee(employeeId);
      return this.mapToEmployeeResponse(employee);
    } catch (error) {
      throw new NotFoundException(`Employee not found: ${employeeId}`);
    }
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update employee',
    description: 'Update employee information (partial updates supported)'
  })
  @ApiParam({ name: 'id', description: 'Employee ID', type: 'string' })
  @ApiBody({ type: UpdateEmployeeDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee updated successfully',
    type: EmployeeResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found'
  })
  @RoleGuard('hr_admin', 'hr_manager', 'supervisor')
  @Permissions('employee:update')
  async updateEmployee(
    @Param('id', ParseUUIDPipe) employeeId: string,
    @Body(ValidationPipe) updateEmployeeDto: UpdateEmployeeDto,
    @CurrentUser() user: User
  ): Promise<EmployeeResponseDto> {
    try {
      // Check if user has permission to update this specific employee
      await this.checkEmployeeUpdatePermission(user, employeeId);

      const employee = await this.employeeInformationService.updateEmployee(employeeId, {
        personalInfo: updateEmployeeDto.personalInfo ? this.convertPersonalInfoDto(updateEmployeeDto.personalInfo as any) : undefined,
        employmentInfo: updateEmployeeDto.employmentInfo ? this.convertEmploymentInfoDto(updateEmployeeDto.employmentInfo as any) : undefined,
        contactInfo: updateEmployeeDto.contactInfo,
        updatedBy: user.id
      });

      return this.mapToEmployeeResponse(employee);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException(`Failed to update employee: ${error.message}`);
    }
  }

  @Delete(':id/terminate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Terminate employee',
    description: 'Terminate an employee with specified termination details'
  })
  @ApiParam({ name: 'id', description: 'Employee ID', type: 'string' })
  @ApiBody({ type: TerminateEmployeeDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee terminated successfully',
    type: EmployeeResponseDto
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Employee not found'
  })
  @RoleGuard('hr_admin', 'hr_manager')
  @Permissions('employee:terminate')
  async terminateEmployee(
    @Param('id', ParseUUIDPipe) employeeId: string,
    @Body(ValidationPipe) terminateDto: TerminateEmployeeDto,
    @CurrentUser() user: User
  ): Promise<EmployeeResponseDto> {
    try {
      const employee = await this.employeeInformationService.terminateEmployee(employeeId, {
        terminationDate: new Date(terminateDto.terminationDate),
        reason: terminateDto.reason,
        terminationType: terminateDto.terminationType,
        finalWorkDay: new Date(terminateDto.finalWorkDay),
        exitInterviewCompleted: terminateDto.exitInterviewCompleted,
        terminatedBy: user.id,
        notes: terminateDto.notes
      });

      return this.mapToEmployeeResponse(employee);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Failed to terminate employee: ${error.message}`);
    }
  }

  @Get(':id/hierarchy')
  @ApiOperation({
    summary: 'Get employee hierarchy',
    description: 'Get employee hierarchy including supervisor and all direct/indirect reports'
  })
  @ApiParam({ name: 'id', description: 'Employee ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Employee hierarchy retrieved',
    schema: {
      type: 'object',
      properties: {
        employee: { $ref: '#/components/schemas/EmployeeResponseDto' },
        supervisor: { $ref: '#/components/schemas/EmployeeResponseDto' },
        directReports: { type: 'array', items: { $ref: '#/components/schemas/EmployeeResponseDto' } },
        allReports: { type: 'array', items: { $ref: '#/components/schemas/EmployeeResponseDto' } }
      }
    }
  })
  @Permissions('employee:read')
  async getEmployeeHierarchy(
    @Param('id', ParseUUIDPipe) employeeId: string,
    @CurrentUser() user: User
  ) {
    try {
      const hierarchy = await this.employeeInformationService.getEmployeeHierarchy(employeeId);
      
      return {
        employee: this.mapToEmployeeResponse(hierarchy.employee),
        supervisor: hierarchy.supervisor ? this.mapToEmployeeResponse(hierarchy.supervisor) : null,
        directReports: hierarchy.directReports.map(emp => this.mapToEmployeeResponse(emp)),
        allReports: hierarchy.allReports.map(emp => this.mapToEmployeeResponse(emp))
      };
    } catch (error) {
      throw new NotFoundException(`Employee hierarchy not found: ${employeeId}`);
    }
  }

  @Post(':id/emergency-contacts')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Add emergency contact',
    description: 'Add an emergency contact for an employee'
  })
  @ApiParam({ name: 'id', description: 'Employee ID', type: 'string' })
  @ApiBody({ type: EmergencyContactDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Emergency contact added successfully'
  })
  @RoleGuard('hr_admin', 'hr_manager', 'employee_self')
  @Permissions('employee:update')
  async addEmergencyContact(
    @Param('id', ParseUUIDPipe) employeeId: string,
    @Body(ValidationPipe) contactDto: EmergencyContactDto,
    @CurrentUser() user: User
  ) {
    try {
      await this.checkEmployeeUpdatePermission(user, employeeId);

      const contact = await this.employeeInformationService.addEmergencyContact(employeeId, {
        name: contactDto.name,
        relationship: contactDto.relationship,
        primaryPhone: contactDto.primaryPhone,
        secondaryPhone: contactDto.secondaryPhone,
        email: contactDto.email,
        address: contactDto.address,
        isPrimary: contactDto.isPrimary
      });

      return contact;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new BadRequestException(`Failed to add emergency contact: ${error.message}`);
    }
  }

  @Post(':id/documents')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Upload employee document',
    description: 'Upload and attach a document to an employee record'
  })
  @ApiConsumes('multipart/form-data')
  @ApiParam({ name: 'id', description: 'Employee ID', type: 'string' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary'
        },
        type: {
          type: 'string',
          enum: ['i9', 'w4', 'contract', 'review', 'disciplinary', 'training', 'other']
        },
        title: { type: 'string' },
        description: { type: 'string' },
        isConfidential: { type: 'boolean' },
        tags: { type: 'array', items: { type: 'string' } }
      }
    }
  })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Document uploaded successfully'
  })
  @RoleGuard('hr_admin', 'hr_manager')
  @Permissions('employee:document:create')
  async uploadEmployeeDocument(
    @Param('id', ParseUUIDPipe) employeeId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: any,
    @CurrentUser() user: User
  ) {
    try {
      if (!file) {
        throw new BadRequestException('File is required');
      }

      // In a real implementation, you would save the file to storage and get the path
      const filePath = `uploads/employees/${employeeId}/${file.originalname}`;

      const document = await this.employeeInformationService.addEmployeeDocument(employeeId, {
        type: body.type,
        title: body.title,
        description: body.description,
        filePath: filePath,
        uploadedBy: user.id,
        expirationDate: body.expirationDate ? new Date(body.expirationDate) : undefined,
        isConfidential: body.isConfidential === 'true',
        tags: body.tags ? (Array.isArray(body.tags) ? body.tags : [body.tags]) : []
      });

      return document;
    } catch (error) {
      throw new BadRequestException(`Failed to upload document: ${error.message}`);
    }
  }

  @Post(':id/notes')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Add employee note',
    description: 'Add a note to an employee record'
  })
  @ApiParam({ name: 'id', description: 'Employee ID', type: 'string' })
  @ApiBody({ type: EmployeeNoteDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Note added successfully'
  })
  @RoleGuard('hr_admin', 'hr_manager', 'supervisor')
  @Permissions('employee:note:create')
  async addEmployeeNote(
    @Param('id', ParseUUIDPipe) employeeId: string,
    @Body(ValidationPipe) noteDto: EmployeeNoteDto,
    @CurrentUser() user: User
  ) {
    try {
      // Implementation would add note to employee record
      const note = {
        id: `note_${Date.now()}`,
        type: noteDto.type,
        content: noteDto.content,
        createdBy: user.id,
        createdAt: new Date(),
        isPrivate: noteDto.isPrivate,
        expiresAt: noteDto.expiresAt ? new Date(noteDto.expiresAt) : undefined
      };

      return note;
    } catch (error) {
      throw new BadRequestException(`Failed to add note: ${error.message}`);
    }
  }

  // Department Management Endpoints
  @Post('departments')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create department',
    description: 'Create a new department'
  })
  @ApiBody({ type: CreateDepartmentDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Department created successfully',
    type: DepartmentResponseDto
  })
  @RoleGuard('hr_admin', 'admin')
  @Permissions('department:create')
  async createDepartment(
    @Body(ValidationPipe) createDepartmentDto: CreateDepartmentDto,
    @CurrentUser() user: User
  ): Promise<DepartmentResponseDto> {
    try {
      const department = await this.employeeInformationService.createDepartment(createDepartmentDto);
      return department;
    } catch (error) {
      throw new BadRequestException(`Failed to create department: ${error.message}`);
    }
  }

  @Get('departments/:id/employees')
  @ApiOperation({
    summary: 'Get department employees',
    description: 'Get all employees in a specific department'
  })
  @ApiParam({ name: 'id', description: 'Department ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Department employees retrieved',
    type: [EmployeeResponseDto]
  })
  @Permissions('employee:read')
  async getDepartmentEmployees(
    @Param('id') departmentId: string,
    @CurrentUser() user: User
  ): Promise<EmployeeResponseDto[]> {
    try {
      const employees = await this.employeeInformationService.getEmployeesByDepartment(departmentId);
      return employees.map(emp => this.mapToEmployeeResponse(emp));
    } catch (error) {
      throw new BadRequestException(`Failed to get department employees: ${error.message}`);
    }
  }

  @Get('organization-chart')
  @ApiOperation({
    summary: 'Get organization chart',
    description: 'Get complete organization chart with departments and reporting structure'
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Organization chart retrieved',
    type: OrganizationChartResponseDto
  })
  @Permissions('employee:read', 'department:read')
  async getOrganizationChart(
    @CurrentUser() user: User
  ): Promise<OrganizationChartResponseDto> {
    try {
      const orgChart = await this.employeeInformationService.getOrganizationChart();
      return orgChart;
    } catch (error) {
      throw new BadRequestException(`Failed to get organization chart: ${error.message}`);
    }
  }

  // Bulk Operations
  @Post('bulk-import')
  @HttpCode(HttpStatus.ACCEPTED)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({
    summary: 'Bulk import employees',
    description: 'Import multiple employees from CSV/Excel file'
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary'
        }
      }
    }
  })
  @ApiResponse({
    status: HttpStatus.ACCEPTED,
    description: 'Bulk import started',
    schema: {
      type: 'object',
      properties: {
        importId: { type: 'string' },
        status: { type: 'string' },
        totalRecords: { type: 'number' }
      }
    }
  })
  @RoleGuard('hr_admin')
  @Permissions('employee:bulk_import')
  async bulkImportEmployees(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: User
  ) {
    try {
      if (!file) {
        throw new BadRequestException('File is required');
      }

      // Implementation would process the file and import employees
      const importId = `import_${Date.now()}`;
      
      return {
        importId,
        status: 'processing',
        message: 'Import started successfully'
      };
    } catch (error) {
      throw new BadRequestException(`Bulk import failed: ${error.message}`);
    }
  }

  // Private helper methods
  private mapToEmployeeResponse(employee: any): EmployeeResponseDto {
    return {
      id: employee.id,
      employeeNumber: employee.employeeNumber,
      personalInfo: employee.personalInfo,
      employmentInfo: employee.employmentInfo,
      contactInfo: employee.contactInfo,
      emergencyContacts: employee.emergencyContacts || [],
      documents: employee.documents || [],
      createdAt: employee.createdAt,
      updatedAt: employee.updatedAt,
      createdBy: employee.createdBy,
      lastModifiedBy: employee.lastModifiedBy
    };
  }

  private convertPersonalInfoDto(dto: PersonalInformationDto): any {
    return {
      ...dto,
      dateOfBirth: new Date(dto.dateOfBirth)
    };
  }

  private convertEmploymentInfoDto(dto: EmploymentInformationDto): any {
    return {
      ...dto,
      hireDate: new Date(dto.hireDate),
      startDate: new Date(dto.startDate),
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      probationEndDate: dto.probationEndDate ? new Date(dto.probationEndDate) : undefined,
      salaryInfo: {
        ...dto.salaryInfo,
        effectiveDate: new Date(dto.salaryInfo.effectiveDate),
        salaryHistory: []
      },
      workSchedule: {
        ...dto.workSchedule,
        workDays: []
      }
    };
  }

  private async checkEmployeeUpdatePermission(user: User, employeeId: string): Promise<void> {
    // Check if user has general update permission or is updating their own record
    const hasGeneralPermission = user.permissions.includes('employee:update');
    const isSelfUpdate = user.id === employeeId;
    
    if (!hasGeneralPermission && !isSelfUpdate) {
      throw new ForbiddenException('Insufficient permissions to update this employee');
    }
  }
}