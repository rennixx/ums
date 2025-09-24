import { Controller, Post, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EnrollmentBackgroundJobsService } from '../services/enrollment-background-jobs.service';

@ApiTags('Background Jobs')
@Controller('api/enrollment/jobs')
export class EnrollmentBackgroundJobsController {
  constructor(
    private readonly backgroundJobsService: EnrollmentBackgroundJobsService,
  ) {}

  @Post('waitlist/process')
  @ApiOperation({ summary: 'Manually trigger waitlist processing' })
  @ApiResponse({
    status: 200,
    description: 'Waitlist processing completed successfully',
  })
  async processWaitlist() {
    return await this.backgroundJobsService.processWaitlistQueue();
  }

  @Post('deadlines/reminders')
  @ApiOperation({ summary: 'Send enrollment deadline reminders' })
  @ApiResponse({
    status: 200,
    description: 'Deadline reminders sent successfully',
  })
  async sendDeadlineReminders() {
    return await this.backgroundJobsService.sendEnrollmentDeadlineReminders();
  }

  @Post('maintenance/run')
  @ApiOperation({ summary: 'Run system maintenance tasks' })
  @ApiResponse({
    status: 200,
    description: 'System maintenance completed successfully',
  })
  async runMaintenance() {
    return await this.backgroundJobsService.performSystemMaintenance();
  }

  @Post('waitlist/positions')
  @ApiOperation({ summary: 'Update waitlist positions' })
  @ApiResponse({
    status: 200,
    description: 'Waitlist positions updated successfully',
  })
  async updateWaitlistPositions() {
    return await this.backgroundJobsService.sendWaitlistPositionUpdates();
  }

  @Post('confirmations/process')
  @ApiOperation({ summary: 'Process enrollment confirmations' })
  @ApiResponse({
    status: 200,
    description: 'Enrollment confirmations processed successfully',
  })
  async processConfirmations() {
    return await this.backgroundJobsService.processEnrollmentConfirmations();
  }

  @Post('alerts/capacity')
  @ApiOperation({ summary: 'Generate capacity alerts' })
  @ApiResponse({
    status: 200,
    description: 'Capacity alerts generated successfully',
  })
  async generateCapacityAlerts() {
    return await this.backgroundJobsService.generateCapacityAlerts();
  }

  @Post('run-all')
  @ApiOperation({ summary: 'Run all background jobs manually' })
  @ApiResponse({
    status: 200,
    description: 'All background jobs executed successfully',
  })
  async runAllJobs() {
    return await this.backgroundJobsService.runAllJobs();
  }

  @Get('health')
  @ApiOperation({ summary: 'Get background jobs system health' })
  @ApiResponse({
    status: 200,
    description: 'System health status retrieved successfully',
  })
  async getSystemHealth() {
    return await this.backgroundJobsService.getSystemHealth();
  }
}