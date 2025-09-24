import {
  Controller,
  Get,
  Param,
  Query,
  ParseUUIDPipe,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { EnrollmentAnalyticsService } from '../services/enrollment-analytics-simplified.service';
import {
  RealTimeStatsDto,
  DepartmentAnalyticsDto,
} from '../dtos/analytics.dto';

@ApiTags('enrollment-analytics')
@Controller('enrollment/analytics')
export class EnrollmentAnalyticsController {
  constructor(
    private readonly analyticsService: EnrollmentAnalyticsService,
  ) {}

  @Get('real-time')
  @ApiOperation({ summary: 'Get real-time enrollment statistics' })
  @ApiResponse({
    status: 200,
    description: 'Real-time enrollment statistics retrieved successfully',
    type: RealTimeStatsDto,
  })
  @ApiQuery({ name: 'semesterId', required: false, description: 'Semester ID (uses current if not provided)' })
  async getRealTimeStatistics(
    @Query('semesterId') semesterId?: string,
  ): Promise<RealTimeStatsDto> {
    return await this.analyticsService.getRealTimeStatistics(semesterId);
  }

  @Get('summary/:semesterId')
  @ApiOperation({ summary: 'Get enrollment summary for a semester' })
  @ApiParam({ name: 'semesterId', description: 'Semester ID' })
  @ApiResponse({
    status: 200,
    description: 'Enrollment summary retrieved successfully',
  })
  async getEnrollmentSummary(
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
  ) {
    return await this.analyticsService.getEnrollmentSummary(semesterId);
  }

  @Get('trends/:semesterId')
  @ApiOperation({ summary: 'Get enrollment trends for a semester' })
  @ApiParam({ name: 'semesterId', description: 'Semester ID' })
  @ApiQuery({ name: 'days', required: false, description: 'Number of days to analyze (default: 30)' })
  @ApiResponse({
    status: 200,
    description: 'Enrollment trends retrieved successfully',
  })
  async getEnrollmentTrends(
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
    @Query('days', new ParseIntPipe({ optional: true })) days = 30,
  ) {
    return await this.analyticsService.getEnrollmentTrends(semesterId, days);
  }

  @Get('capacity/:semesterId')
  @ApiOperation({ summary: 'Get capacity analysis for a semester' })
  @ApiParam({ name: 'semesterId', description: 'Semester ID' })
  @ApiResponse({
    status: 200,
    description: 'Capacity analysis retrieved successfully',
  })
  async getCapacityAnalysis(
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
  ) {
    return await this.analyticsService.getCapacityAnalysis(semesterId);
  }

  @Get('department/:departmentId')
  @ApiOperation({ summary: 'Get analytics for a specific department' })
  @ApiParam({ name: 'departmentId', description: 'Department ID' })
  @ApiQuery({ name: 'semesterId', required: false, description: 'Semester ID (all semesters if not provided)' })
  @ApiResponse({
    status: 200,
    description: 'Department analytics retrieved successfully',
    type: DepartmentAnalyticsDto,
  })
  async getDepartmentAnalytics(
    @Param('departmentId', ParseUUIDPipe) departmentId: string,
    @Query('semesterId') semesterId?: string,
  ): Promise<DepartmentAnalyticsDto> {
    return await this.analyticsService.getDepartmentAnalytics(
      departmentId,
      semesterId,
    );
  }

  @Get('dashboard/:semesterId')
  @ApiOperation({ summary: 'Get comprehensive dashboard data for administrators' })
  @ApiParam({ name: 'semesterId', description: 'Semester ID' })
  @ApiResponse({
    status: 200,
    description: 'Dashboard data retrieved successfully',
  })
  async getDashboardData(
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
  ) {
    const [
      realTimeStats,
      summary,
      trends,
      capacityAnalysis,
    ] = await Promise.all([
      this.analyticsService.getRealTimeStatistics(semesterId),
      this.analyticsService.getEnrollmentSummary(semesterId),
      this.analyticsService.getEnrollmentTrends(semesterId, 14), // 2 weeks
      this.analyticsService.getCapacityAnalysis(semesterId),
    ]);

    return {
      semesterId,
      generatedAt: new Date(),
      realTimeStats,
      summary,
      trends,
      capacityAnalysis,
    };
  }

  @Get('reports/export/:semesterId')
  @ApiOperation({ summary: 'Export comprehensive enrollment report' })
  @ApiParam({ name: 'semesterId', description: 'Semester ID' })
  @ApiQuery({ name: 'format', required: false, description: 'Export format (json, csv)' })
  @ApiResponse({
    status: 200,
    description: 'Report exported successfully',
  })
  async exportReport(
    @Param('semesterId', ParseUUIDPipe) semesterId: string,
    @Query('format') format = 'json',
  ) {
    const [
      realTimeStats,
      summary,
      capacityAnalysis,
    ] = await Promise.all([
      this.analyticsService.getRealTimeStatistics(semesterId),
      this.analyticsService.getEnrollmentSummary(semesterId),
      this.analyticsService.getCapacityAnalysis(semesterId),
    ]);

    const report = {
      exportedAt: new Date(),
      semesterId,
      format,
      data: {
        realTimeStats,
        summary,
        capacityAnalysis,
      },
    };

    if (format === 'csv') {
      // For CSV format, we'd need to flatten the data structure
      // This is a simplified version - in production, you'd use a proper CSV library
      return {
        message: 'CSV export would be implemented here',
        report,
      };
    }

    return report;
  }
}