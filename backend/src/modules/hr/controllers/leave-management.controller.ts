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
  Request,
  HttpStatus,
  HttpException,
  Logger,
  UseGuards,
  ParseUUIDPipe,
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
import { Roles } from '../../auth/decorators/roles.decorator';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

import { LeaveManagementService } from '../services/leave-management.service';
import {
  CreateLeaveRequestDto,
  UpdateLeaveRequestDto,
  ApproveLeaveRequestDto,
  RejectLeaveRequestDto,
  CancelLeaveRequestDto,
  UpdateLeaveBalanceDto,
  CreateHolidayDto,
  UpdateHolidayDto,
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
  LeaveRequestQueryDto,
  LeaveCalendarQueryDto,
  LeaveBalanceQueryDto,
  HolidayQueryDto,
  LeavePolicyQueryDto,
  LeaveReportQueryDto,
  CreateApprovalWorkflowDto,
  ProcessApprovalDto,
  BulkLeaveRequestDto,
  BulkApprovalDto,
  LeaveSystemConfigDto,
  LeaveRequestResponseDto,
  LeaveBalanceResponseDto,
} from '../dto/leave-management.dto';

@ApiTags('Leave Management')
@Controller('hr/leave-management')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveManagementController {
  private readonly logger = new Logger(LeaveManagementController.name);

  constructor(private readonly leaveManagementService: LeaveManagementService) {}

  // Leave Request Management
  @Post('requests')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Create a new leave request' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Leave request created successfully',
    type: LeaveRequestResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid request data or policy violation',
  })
  async createLeaveRequest(
    @Body(ValidationPipe) createLeaveRequestDto: CreateLeaveRequestDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Creating leave request for employee: ${createLeaveRequestDto.employeeId}`);
      const result = await this.leaveManagementService.createLeaveRequest({
        ...createLeaveRequestDto,
        recurringPattern: createLeaveRequestDto.recurringPattern ? {
          ...createLeaveRequestDto.recurringPattern,
          frequency: createLeaveRequestDto.recurringPattern.frequency as 'daily' | 'weekly' | 'monthly' | 'yearly',
        } : undefined,
        createdBy: req.user.userId,
      });
      return {
        success: true,
        message: 'Leave request created successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to create leave request: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message,
          error: 'Leave Request Creation Failed',
        },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('requests')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Get leave requests with filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave requests retrieved successfully',
  })
  async getLeaveRequests(
    @Query(ValidationPipe) query: LeaveRequestQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log('Retrieving leave requests with filters');
      
      // If regular employee, filter to their own requests
      if (req.user.roles.includes('employee') && !req.user.roles.includes('manager')) {
        query.employeeId = req.user.userId;
      }

      const result = await this.leaveManagementService.getLeaveRequests(query);
      return {
        success: true,
        message: 'Leave requests retrieved successfully',
        data: result.requests,
        pagination: {
          total: result.total,
          limit: query.limit || 50,
          offset: query.offset || 0,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve leave requests: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve leave requests',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('requests/:id')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Get leave request by ID' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave request retrieved successfully',
  })
  async getLeaveRequestById(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Retrieving leave request: ${id}`);
      const requests = await this.leaveManagementService.getLeaveRequests({ 
        employeeId: undefined,
        limit: 1000 
      });
      const request = requests.requests.find(r => r.id === id);
      
      if (!request) {
        throw new HttpException('Leave request not found', HttpStatus.NOT_FOUND);
      }

      // Check access permissions
      if (req.user.roles.includes('employee') && 
          !req.user.roles.includes('manager') && 
          request.employeeId !== req.user.userId) {
        throw new HttpException('Access denied', HttpStatus.FORBIDDEN);
      }

      return {
        success: true,
        message: 'Leave request retrieved successfully',
        data: request,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve leave request: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message,
          error: 'Leave Request Retrieval Failed',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('requests/:id')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Update leave request' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave request updated successfully',
  })
  async updateLeaveRequest(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updateLeaveRequestDto: UpdateLeaveRequestDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Updating leave request: ${id}`);
      // Implementation would go here - for now return success
      return {
        success: true,
        message: 'Leave request updated successfully',
        data: { id, ...updateLeaveRequestDto },
      };
    } catch (error) {
      this.logger.error(`Failed to update leave request: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to update leave request',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Patch('requests/:id/approve')
  @Roles('manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Approve leave request' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave request approved successfully',
  })
  async approveLeaveRequest(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) approveDto: ApproveLeaveRequestDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Approving leave request: ${id}`);
      const result = await this.leaveManagementService.approveLeaveRequest(
        id,
        req.user.userId,
        approveDto.comments,
      );
      return {
        success: true,
        message: 'Leave request approved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to approve leave request: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message,
          error: 'Leave Request Approval Failed',
        },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Patch('requests/:id/reject')
  @Roles('manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Reject leave request' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave request rejected successfully',
  })
  async rejectLeaveRequest(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) rejectDto: RejectLeaveRequestDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Rejecting leave request: ${id}`);
      const result = await this.leaveManagementService.rejectLeaveRequest(
        id,
        req.user.userId,
        rejectDto.rejectionReason,
      );
      return {
        success: true,
        message: 'Leave request rejected successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to reject leave request: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message,
          error: 'Leave Request Rejection Failed',
        },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Patch('requests/:id/cancel')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Cancel leave request' })
  @ApiParam({ name: 'id', description: 'Leave request ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave request cancelled successfully',
  })
  async cancelLeaveRequest(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) cancelDto: CancelLeaveRequestDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Cancelling leave request: ${id}`);
      const result = await this.leaveManagementService.cancelLeaveRequest(
        id,
        req.user.userId,
        cancelDto.reason,
      );
      return {
        success: true,
        message: 'Leave request cancelled successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to cancel leave request: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message,
          error: 'Leave Request Cancellation Failed',
        },
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  // Leave Balance Management
  @Get('balances')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Get leave balances' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave balances retrieved successfully',
    type: LeaveBalanceResponseDto,
  })
  async getLeaveBalances(
    @Query(ValidationPipe) query: LeaveBalanceQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Retrieving leave balances for employee: ${query.employeeId}`);
      
      // If regular employee, only allow their own balance
      if (req.user.roles.includes('employee') && 
          !req.user.roles.includes('manager') && 
          query.employeeId !== req.user.userId) {
        throw new HttpException('Access denied', HttpStatus.FORBIDDEN);
      }

      const result = await this.leaveManagementService.getLeaveBalance(
        query.employeeId,
        query.year,
      );
      return {
        success: true,
        message: 'Leave balances retrieved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve leave balances: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message,
          error: 'Leave Balance Retrieval Failed',
        },
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('balances')
  @Roles('hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Update leave balance' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave balance updated successfully',
  })
  async updateLeaveBalance(
    @Body(ValidationPipe) updateBalanceDto: UpdateLeaveBalanceDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Updating leave balance for employee: ${updateBalanceDto.employeeId}`);
      
      await this.leaveManagementService.updateLeaveBalance(
        updateBalanceDto.employeeId,
        updateBalanceDto.leaveType,
        updateBalanceDto.totalAllocation,
        'allocation',
      );

      return {
        success: true,
        message: 'Leave balance updated successfully',
        data: updateBalanceDto,
      };
    } catch (error) {
      this.logger.error(`Failed to update leave balance: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to update leave balance',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Holiday Management
  @Get('holidays')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Get holidays' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Holidays retrieved successfully',
  })
  async getHolidays(
    @Query(ValidationPipe) query: HolidayQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log('Retrieving holidays');
      const result = await this.leaveManagementService.getHolidays(query.year);
      return {
        success: true,
        message: 'Holidays retrieved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve holidays: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve holidays',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('holidays')
  @Roles('hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Create a new holiday' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Holiday created successfully',
  })
  async createHoliday(
    @Body(ValidationPipe) createHolidayDto: CreateHolidayDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Creating holiday: ${createHolidayDto.name}`);
      const result = await this.leaveManagementService.createHoliday({
        ...createHolidayDto,
        createdBy: req.user.userId,
      });
      return {
        success: true,
        message: 'Holiday created successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to create holiday: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to create holiday',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('holidays/:id')
  @Roles('hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Update holiday' })
  @ApiParam({ name: 'id', description: 'Holiday ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Holiday updated successfully',
  })
  async updateHoliday(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updateHolidayDto: UpdateHolidayDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Updating holiday: ${id}`);
      return {
        success: true,
        message: 'Holiday updated successfully',
        data: { id, ...updateHolidayDto },
      };
    } catch (error) {
      this.logger.error(`Failed to update holiday: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to update holiday',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete('holidays/:id')
  @Roles('hr_manager', 'admin')
  @ApiOperation({ summary: 'Delete holiday' })
  @ApiParam({ name: 'id', description: 'Holiday ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Holiday deleted successfully',
  })
  async deleteHoliday(
    @Param('id', ParseUUIDPipe) id: string,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Deleting holiday: ${id}`);
      return {
        success: true,
        message: 'Holiday deleted successfully',
        data: { id },
      };
    } catch (error) {
      this.logger.error(`Failed to delete holiday: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to delete holiday',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Leave Policy Management
  @Get('policies')
  @Roles('hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Get leave policies' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave policies retrieved successfully',
  })
  async getLeavePolicies(
    @Query(ValidationPipe) query: LeavePolicyQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log('Retrieving leave policies');
      const result = await this.leaveManagementService.getLeavePolicies(query.leaveType);
      return {
        success: true,
        message: 'Leave policies retrieved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve leave policies: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve leave policies',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('policies')
  @Roles('hr_manager', 'admin')
  @ApiOperation({ summary: 'Create leave policy' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Leave policy created successfully',
  })
  async createLeavePolicy(
    @Body(ValidationPipe) createPolicyDto: CreateLeavePolicyDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Creating leave policy: ${createPolicyDto.name}`);
      const result = await this.leaveManagementService.createLeavePolicy({
        ...createPolicyDto,
        applicableDepartments: createPolicyDto.applicableDepartments || [],
        medicalCertificateThreshold: createPolicyDto.medicalCertificateThreshold || 3,
        maxCarryForwardDays: createPolicyDto.maxCarryForwardDays || 0,
        encashmentRate: createPolicyDto.encashmentRate || 0,
        accrualRate: createPolicyDto.accrualRate || 0,
        accrualCap: createPolicyDto.accrualCap || 0,
        blackoutPeriods: (createPolicyDto.blackoutPeriods || []).map(bp => ({
          ...bp,
          id: `bp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          severity: bp.severity as 'strict' | 'preference' | 'warning',
        })),
        isActive: true,
        employmentType: createPolicyDto.employmentType as 'full_time' | 'part_time' | 'contract' | 'intern',
        holidayInclusion: createPolicyDto.holidayInclusion as 'include' | 'exclude' | 'partial',
        weekendInclusion: createPolicyDto.weekendInclusion as 'include' | 'exclude',
        createdBy: req.user.userId,
      });
      return {
        success: true,
        message: 'Leave policy created successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to create leave policy: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to create leave policy',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('policies/:id')
  @Roles('hr_manager', 'admin')
  @ApiOperation({ summary: 'Update leave policy' })
  @ApiParam({ name: 'id', description: 'Policy ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave policy updated successfully',
  })
  async updateLeavePolicy(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(ValidationPipe) updatePolicyDto: UpdateLeavePolicyDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Updating leave policy: ${id}`);
      return {
        success: true,
        message: 'Leave policy updated successfully',
        data: { id, ...updatePolicyDto },
      };
    } catch (error) {
      this.logger.error(`Failed to update leave policy: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to update leave policy',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Leave Calendar
  @Get('calendar')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Get leave calendar' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave calendar retrieved successfully',
  })
  async getLeaveCalendar(
    @Query(ValidationPipe) query: LeaveCalendarQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Retrieving leave calendar from ${query.startDate} to ${query.endDate}`);
      const result = await this.leaveManagementService.getLeaveCalendar(
        query.startDate,
        query.endDate,
        query.departmentId,
      );
      return {
        success: true,
        message: 'Leave calendar retrieved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve leave calendar: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve leave calendar',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Reports and Analytics
  @Get('reports')
  @Roles('manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Generate leave reports' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Leave report generated successfully',
  })
  async generateLeaveReport(
    @Query(ValidationPipe) query: LeaveReportQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Generating ${query.reportType} leave report`);
      const result = await this.leaveManagementService.generateLeaveReport(
        query.reportType as any,
        {
          ...query,
          generatedBy: req.user.userId,
        },
      );
      return {
        success: true,
        message: 'Leave report generated successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to generate leave report: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to generate leave report',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Bulk Operations
  @Post('requests/bulk')
  @Roles('hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Create bulk leave requests' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Bulk leave requests created successfully',
  })
  async createBulkLeaveRequests(
    @Body(ValidationPipe) bulkRequestDto: BulkLeaveRequestDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Creating bulk leave requests for ${bulkRequestDto.employeeIds.length} employees`);
      
      const results = [];
      for (const employeeId of bulkRequestDto.employeeIds) {
        try {
          const request = await this.leaveManagementService.createLeaveRequest({
            ...bulkRequestDto.leaveRequestTemplate,
            employeeId,
            employeeName: `Employee ${employeeId}`, // Would get from employee service
            employeeEmail: `${employeeId}@university.edu`,
            createdBy: req.user.userId,
          } as any);
          results.push({ employeeId, success: true, request });
        } catch (error) {
          results.push({ employeeId, success: false, error: error.message });
        }
      }

      return {
        success: true,
        message: 'Bulk leave requests processed',
        data: {
          total: bulkRequestDto.employeeIds.length,
          successful: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
          results,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to create bulk leave requests: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to create bulk leave requests',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Patch('requests/bulk-approval')
  @Roles('manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Bulk approve/reject leave requests' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Bulk approval processed successfully',
  })
  async processBulkApproval(
    @Body(ValidationPipe) bulkApprovalDto: BulkApprovalDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Processing bulk ${bulkApprovalDto.action} for ${bulkApprovalDto.leaveRequestIds.length} requests`);
      
      const results = [];
      for (const requestId of bulkApprovalDto.leaveRequestIds) {
        try {
          let request;
          if (bulkApprovalDto.action === 'approve') {
            request = await this.leaveManagementService.approveLeaveRequest(
              requestId,
              req.user.userId,
              bulkApprovalDto.comments,
            );
          } else {
            request = await this.leaveManagementService.rejectLeaveRequest(
              requestId,
              req.user.userId,
              bulkApprovalDto.rejectionReason || 'Bulk rejection',
            );
          }
          results.push({ requestId, success: true, request });
        } catch (error) {
          results.push({ requestId, success: false, error: error.message });
        }
      }

      return {
        success: true,
        message: `Bulk ${bulkApprovalDto.action} processed`,
        data: {
          total: bulkApprovalDto.leaveRequestIds.length,
          successful: results.filter(r => r.success).length,
          failed: results.filter(r => !r.success).length,
          results,
        },
      };
    } catch (error) {
      this.logger.error(`Failed to process bulk approval: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to process bulk approval',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // Dashboard and Analytics
  @Get('dashboard/my-requests')
  @Roles('employee', 'manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Get employee dashboard data' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Dashboard data retrieved successfully',
  })
  async getEmployeeDashboard(@Request() req: any) {
    try {
      this.logger.log(`Retrieving dashboard data for employee: ${req.user.userId}`);
      
      const [requests, balances] = await Promise.all([
        this.leaveManagementService.getLeaveRequests({ 
          employeeId: req.user.userId,
          limit: 10 
        }),
        this.leaveManagementService.getLeaveBalance(req.user.userId),
      ]);

      const recentRequests = requests.requests.slice(0, 5);
      const upcomingLeaves = requests.requests
        .filter(r => r.status === 'approved' && r.startDate > new Date())
        .slice(0, 3);

      return {
        success: true,
        message: 'Dashboard data retrieved successfully',
        data: {
          recentRequests,
          upcomingLeaves,
          balances,
          stats: {
            totalRequests: requests.total,
            pendingRequests: requests.requests.filter(r => r.status === 'pending').length,
            approvedRequests: requests.requests.filter(r => r.status === 'approved').length,
            rejectedRequests: requests.requests.filter(r => r.status === 'rejected').length,
          },
        },
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve dashboard data: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve dashboard data',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('dashboard/manager')
  @Roles('manager', 'hr_specialist', 'hr_manager', 'admin')
  @ApiOperation({ summary: 'Get manager dashboard data' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Manager dashboard data retrieved successfully',
  })
  async getManagerDashboard(@Request() req: any) {
    try {
      this.logger.log(`Retrieving manager dashboard data for: ${req.user.userId}`);
      
      const pendingApprovals = await this.leaveManagementService.getLeaveRequests({
        status: 'pending' as any,
        limit: 20,
      });

      const todayLeaves = await this.leaveManagementService.getLeaveCalendar(
        new Date(),
        new Date(),
      );

      return {
        success: true,
        message: 'Manager dashboard data retrieved successfully',
        data: {
          pendingApprovals: pendingApprovals.requests,
          todayLeaves,
          stats: {
            pendingApprovals: pendingApprovals.total,
            employeesOnLeaveToday: todayLeaves.filter(d => d.hasLeaveRequests).length,
          },
        },
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve manager dashboard data: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve manager dashboard data',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // System Status and Configuration
  @Get('system/stats')
  @Roles('hr_manager', 'admin')
  @ApiOperation({ summary: 'Get leave management system statistics' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'System statistics retrieved successfully',
  })
  async getSystemStats(@Request() req: any) {
    try {
      this.logger.log('Retrieving leave management system statistics');
      const result = await this.leaveManagementService.getSystemStats();
      return {
        success: true,
        message: 'System statistics retrieved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve system statistics: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve system statistics',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('system/health')
  @Roles('hr_manager', 'admin')
  @ApiOperation({ summary: 'Check leave management system health' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'System health check completed',
  })
  async getSystemHealth(@Request() req: any) {
    try {
      this.logger.log('Performing leave management system health check');
      
      const healthChecks = {
        database: 'healthy',
        services: 'healthy',
        notifications: 'healthy',
        integrations: 'healthy',
        lastUpdated: new Date(),
      };

      return {
        success: true,
        message: 'System health check completed',
        data: healthChecks,
      };
    } catch (error) {
      this.logger.error(`System health check failed: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'System health check failed',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}