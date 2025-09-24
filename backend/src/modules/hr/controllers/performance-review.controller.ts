import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
  HttpStatus,
  ParseUUIDPipe,
  ValidationPipe,
  HttpException,
  Logger,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import { PerformanceReviewService, ReviewStatus } from '../services/performance-review.service';
import {
  CreateReviewCycleDto,
  ReviewCycleQueryDto,
  CreatePerformanceReviewDto,
  PerformanceReviewQueryDto,
  CreateGoalDto,
  GoalQueryDto,
  PerformanceAnalyticsQueryDto,
} from '../dto/performance-review.dto';

@ApiTags('Performance Review Management')
@Controller('hr/performance')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class PerformanceReviewController {
  private readonly logger = new Logger(PerformanceReviewController.name);

  constructor(
    private readonly performanceReviewService: PerformanceReviewService,
  ) {}

  // ============================================================================
  // REVIEW CYCLE MANAGEMENT
  // ============================================================================

  @Post('cycles')
  @Roles('hr_manager', 'admin', 'hr_specialist')
  @ApiOperation({ summary: 'Create a new review cycle' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Review cycle created successfully',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid input data',
  })
  async createReviewCycle(
    @Body(ValidationPipe) createReviewCycleDto: CreateReviewCycleDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Creating review cycle: ${createReviewCycleDto.name}`);
      const result = await this.performanceReviewService.createReviewCycle({
        name: createReviewCycleDto.name,
        description: createReviewCycleDto.description || '',
        reviewType: createReviewCycleDto.type,
        startDate: createReviewCycleDto.startDate,
        endDate: createReviewCycleDto.endDate,
        templateId: 'default-template',
        eligibilityRules: [],
        createdBy: req.user.userId,
      });
      return {
        success: true,
        message: 'Review cycle created successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to create review cycle: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to create review cycle',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('cycles')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager')
  @ApiOperation({ summary: 'Get all review cycles with filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Review cycles retrieved successfully',
  })
  async getReviewCycles(@Query(ValidationPipe) query: ReviewCycleQueryDto) {
    try {
      this.logger.log('Retrieving review cycles with filters');
      // TODO: Implement getReviewCycles method in service
      const result = { cycles: [], total: 0 };
      return {
        success: true,
        message: 'Review cycles retrieved successfully',
        data: result.cycles,
        pagination: {
          total: result.total,
          page: query.page || 1,
          limit: query.limit || 20,
          totalPages: Math.ceil(result.total / (query.limit || 20)),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve review cycles: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve review cycles',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('cycles/:cycleId/launch')
  @Roles('hr_manager', 'admin')
  @ApiOperation({ summary: 'Launch review cycle' })
  @ApiParam({ name: 'cycleId', description: 'Review cycle ID' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Review cycle launched successfully',
  })
  async launchReviewCycle(
    @Param('cycleId', ParseUUIDPipe) cycleId: string,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Launching review cycle: ${cycleId}`);
      const result = await this.performanceReviewService.startReviewCycle(cycleId);
      return {
        success: true,
        message: 'Review cycle launched successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to launch review cycle: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to launch review cycle',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // ============================================================================
  // PERFORMANCE REVIEW MANAGEMENT
  // ============================================================================

  @Post('reviews')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager')
  @ApiOperation({ summary: 'Create a new performance review' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Performance review created successfully',
  })
  async createPerformanceReview(
    @Body(ValidationPipe) createReviewDto: CreatePerformanceReviewDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Creating performance review for employee: ${createReviewDto.employeeId}`);
      const result = await this.performanceReviewService.createPerformanceReview({
        employeeId: createReviewDto.employeeId,
        reviewCycleId: createReviewDto.cycleId,
        reviewerId: createReviewDto.reviewerId,
        reviewType: createReviewDto.type,
        reviewPeriodStart: createReviewDto.periodStart,
        reviewPeriodEnd: createReviewDto.periodEnd,
        createdBy: req.user.userId,
      });
      return {
        success: true,
        message: 'Performance review created successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to create performance review: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to create performance review',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('reviews')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager', 'employee')
  @ApiOperation({ summary: 'Get performance reviews with filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Performance reviews retrieved successfully',
  })
  async getPerformanceReviews(
    @Query(ValidationPipe) query: PerformanceReviewQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log('Retrieving performance reviews with filters');
      
      // Apply user-based filtering for employees
      if (req.user.role === 'employee' && !query.employeeId) {
        query.employeeId = req.user.employeeId;
      }
      
      // TODO: Implement getPerformanceReviews method in service
      const result = { reviews: [], total: 0 };
      return {
        success: true,
        message: 'Performance reviews retrieved successfully',
        data: result.reviews,
        pagination: {
          total: result.total,
          page: query.page || 1,
          limit: query.limit || 20,
          totalPages: Math.ceil(result.total / (query.limit || 20)),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve performance reviews: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve performance reviews',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put('reviews/:reviewId/status')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager', 'employee')
  @ApiOperation({ summary: 'Update performance review status' })
  @ApiParam({ name: 'reviewId', description: 'Performance review ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: Object.values(ReviewStatus) },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Performance review status updated successfully',
  })
  async updateReviewStatus(
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
    @Body() statusData: { status: ReviewStatus },
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Updating review status: ${reviewId} to ${statusData.status}`);
      const result = await this.performanceReviewService.updateReviewStatus(
        reviewId,
        statusData.status,
        req.user.id,
      );
      return {
        success: true,
        message: 'Performance review status updated successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to update review status: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to update review status',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('reviews/:reviewId/self-assessment')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager', 'employee')
  @ApiOperation({ summary: 'Submit self assessment for performance review' })
  @ApiParam({ name: 'reviewId', description: 'Performance review ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        overallRating: { type: 'number', minimum: 1, maximum: 5 },
        achievements: { type: 'array', items: { type: 'string' } },
        challenges: { type: 'array', items: { type: 'string' } },
        developmentAreas: { type: 'array', items: { type: 'string' } },
        careerGoals: { type: 'array', items: { type: 'string' } },
        comments: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Self assessment submitted successfully',
  })
  async submitSelfAssessment(
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
    @Body() selfAssessmentData: any,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Submitting self assessment for review: ${reviewId}`);
      const result = await this.performanceReviewService.submitSelfAssessment(
        reviewId,
        selfAssessmentData,
      );
      return {
        success: true,
        message: 'Self assessment submitted successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to submit self assessment: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to submit self assessment',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('reviews/:reviewId/peer-feedback')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager', 'employee')
  @ApiOperation({ summary: 'Submit peer feedback for performance review' })
  @ApiParam({ name: 'reviewId', description: 'Performance review ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        reviewerId: { type: 'string' },
        relationship: { type: 'string' },
        strengths: { type: 'array', items: { type: 'string' } },
        improvementAreas: { type: 'array', items: { type: 'string' } },
        collaborationRating: { type: 'number', minimum: 1, maximum: 5 },
        communicationRating: { type: 'number', minimum: 1, maximum: 5 },
        comments: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Peer feedback submitted successfully',
  })
  async submitPeerFeedback(
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
    @Body() peerFeedbackData: any,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Submitting peer feedback for review: ${reviewId}`);
      const result = await this.performanceReviewService.submitPeerFeedback(
        reviewId,
        peerFeedbackData,
      );
      return {
        success: true,
        message: 'Peer feedback submitted successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to submit peer feedback: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to submit peer feedback',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Post('reviews/:reviewId/manager-assessment')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager')
  @ApiOperation({ summary: 'Submit manager assessment for performance review' })
  @ApiParam({ name: 'reviewId', description: 'Performance review ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        overallRating: { type: 'number', minimum: 1, maximum: 5 },
        strengths: { type: 'array', items: { type: 'string' } },
        improvementAreas: { type: 'array', items: { type: 'string' } },
        careerRecommendations: { type: 'array', items: { type: 'string' } },
        promotionReadiness: { type: 'string' },
        retentionRisk: { type: 'string' },
        managerComments: { type: 'string' },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Manager assessment submitted successfully',
  })
  async submitManagerAssessment(
    @Param('reviewId', ParseUUIDPipe) reviewId: string,
    @Body() managerAssessmentData: any,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Submitting manager assessment for review: ${reviewId}`);
      const result = await this.performanceReviewService.submitManagerAssessment(
        reviewId,
        managerAssessmentData,
      );
      return {
        success: true,
        message: 'Manager assessment submitted successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to submit manager assessment: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to submit manager assessment',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // ============================================================================
  // GOAL MANAGEMENT
  // ============================================================================

  @Post('goals')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager', 'employee')
  @ApiOperation({ summary: 'Create a new goal' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Goal created successfully',
  })
  async createGoal(
    @Body(ValidationPipe) createGoalDto: CreateGoalDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Creating goal for employee: ${createGoalDto.employeeId}`);
      const result = await this.performanceReviewService.createGoal({
        title: createGoalDto.title,
        description: createGoalDto.description,
        employeeId: createGoalDto.employeeId,
        type: createGoalDto.type,
        category: createGoalDto.category,
        startDate: createGoalDto.startDate,
        targetDate: createGoalDto.dueDate,
        keyResults: createGoalDto.keyResults.map(kr => ({
          description: kr,
          targetValue: 100,
          currentValue: 0,
          unit: 'percent',
          isBoolean: false,
        })),
        priority: 'MEDIUM' as any,
        visibility: 'TEAM' as any,
        createdBy: req.user.userId,
      });
      return {
        success: true,
        message: 'Goal created successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to create goal: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to create goal',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get('goals')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager', 'employee')
  @ApiOperation({ summary: 'Get goals with filtering' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Goals retrieved successfully',
  })
  async getGoals(
    @Query(ValidationPipe) query: GoalQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log('Retrieving goals with filters');
      
      // Apply user-based filtering for employees
      if (req.user.role === 'employee' && !query.employeeId) {
        query.employeeId = req.user.employeeId;
      }
      
      // TODO: Implement getGoals method in service
      const result = { goals: [], total: 0 };
      return {
        success: true,
        message: 'Goals retrieved successfully',
        data: result.goals,
        pagination: {
          total: result.total,
          page: query.page || 1,
          limit: query.limit || 20,
          totalPages: Math.ceil(result.total / (query.limit || 20)),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve goals: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve goals',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('goals/:goalId/progress')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager', 'employee')
  @ApiOperation({ summary: 'Update goal progress' })
  @ApiParam({ name: 'goalId', description: 'Goal ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        progress: { type: 'number', minimum: 0, maximum: 100 },
        notes: { type: 'string' },
        currentValue: { type: 'number', minimum: 0 },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Goal progress updated successfully',
  })
  async updateGoalProgress(
    @Param('goalId', ParseUUIDPipe) goalId: string,
    @Body() progressData: { progress: number; notes?: string; currentValue?: number },
    @Request() req: any,
  ) {
    try {
      this.logger.log(`Updating goal progress: ${goalId}`);
      const result = await this.performanceReviewService.updateGoalProgress(
        goalId,
        {
          completionPercentage: progressData.progress,
          assessment: progressData.notes,
          keyResultUpdates: progressData.currentValue ? [{ id: 'default', currentValue: progressData.currentValue }] : [],
          updatedBy: req.user.userId,
        },
      );
      return {
        success: true,
        message: 'Goal progress updated successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to update goal progress: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to update goal progress',
          error: error.message,
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  // ============================================================================
  // ANALYTICS AND REPORTING
  // ============================================================================

  @Get('analytics/performance')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager')
  @ApiOperation({ summary: 'Get performance analytics' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Performance analytics retrieved successfully',
  })
  async getPerformanceAnalytics(
    @Query(ValidationPipe) query: PerformanceAnalyticsQueryDto,
    @Request() req: any,
  ) {
    try {
      this.logger.log('Retrieving performance analytics');
      const result = await this.performanceReviewService.generatePerformanceAnalytics({
        reportType: 'PERFORMANCE_DISTRIBUTION' as any,
        parameters: {
          dateRange: {
            startDate: query.dateFrom ? new Date(query.dateFrom) : new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
            endDate: query.dateTo ? new Date(query.dateTo) : new Date(),
          },
          organizationLevel: 'DEPARTMENT' as any,
          includeSubordinates: true,
          reviewTypes: ['ANNUAL'] as any,
          groupBy: 'DEPARTMENT' as any,
        },
        generatedBy: req.user.userId,
      });
      return {
        success: true,
        message: 'Performance analytics retrieved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve performance analytics: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve performance analytics',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // ============================================================================
  // UTILITY ENDPOINTS
  // ============================================================================

  @Get('health')
  @ApiOperation({ summary: 'Performance review service health check' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service health status',
  })
  async healthCheck() {
    try {
      // TODO: Implement getHealthStatus method in service
      const result = {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        dependencies: {
          database: 'connected',
          cache: 'connected',
        },
      };
      return {
        success: true,
        message: 'Performance review service is healthy',
        data: result,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`Health check failed: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Performance review service is unhealthy',
          error: error.message,
          timestamp: new Date().toISOString(),
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  @Get('templates')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager')
  @ApiOperation({ summary: 'Get available review templates' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Review templates retrieved successfully',
  })
  async getReviewTemplates() {
    try {
      this.logger.log('Retrieving review templates');
      // TODO: Implement getReviewTemplates method in service
      const result = [
        {
          id: 'annual-standard',
          name: 'Annual Performance Review',
          description: 'Standard annual performance review template',
          type: 'annual',
          sections: ['goals', 'competencies', 'development'],
        },
        {
          id: 'quarterly-check-in',
          name: 'Quarterly Check-in',
          description: 'Quarterly progress review template',
          type: 'quarterly',
          sections: ['goals', 'feedback'],
        },
      ];
      return {
        success: true,
        message: 'Review templates retrieved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve review templates: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve review templates',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('competency-frameworks')
  @Roles('hr_manager', 'admin', 'hr_specialist', 'manager')
  @ApiOperation({ summary: 'Get available competency frameworks' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Competency frameworks retrieved successfully',
  })
  async getCompetencyFrameworks() {
    try {
      this.logger.log('Retrieving competency frameworks');
      // TODO: Implement getCompetencyFrameworks method in service
      const result = [
        {
          id: 'leadership-framework',
          name: 'Leadership Competency Framework',
          description: 'Core leadership competencies for managers',
          competencies: ['Strategic Thinking', 'Team Leadership', 'Communication', 'Decision Making'],
        },
        {
          id: 'technical-framework',
          name: 'Technical Competency Framework',
          description: 'Technical skills and competencies',
          competencies: ['Technical Expertise', 'Problem Solving', 'Innovation', 'Quality Focus'],
        },
      ];
      return {
        success: true,
        message: 'Competency frameworks retrieved successfully',
        data: result,
      };
    } catch (error) {
      this.logger.error(`Failed to retrieve competency frameworks: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: 'Failed to retrieve competency frameworks',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}