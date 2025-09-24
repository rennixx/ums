import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AcademicIntegrityService } from '../services/academic-integrity.service';
import { PeerAssessmentService } from '../services/peer-assessment.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import {
  PlagiarismScanOptionsDto,
  PlagiarismDetectionResultDto,
  CreateViolationReportDto,
  IntegrityViolationReportDto,
  SubmitPeerReviewDto,
  PeerAssessmentSetupDto,
  PeerAssessmentResultsDto,
  IntegrityStatisticsDto,
  IntegrityReportFiltersDto
} from '../dto/academic-integrity.dto';

@ApiTags('Academic Integrity')
@Controller('grading/integrity')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AcademicIntegrityController {
  constructor(
    private readonly integrityService: AcademicIntegrityService,
    private readonly peerAssessmentService: PeerAssessmentService,
  ) {}

  @Post('plagiarism/scan/:submissionId')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Run plagiarism detection on a submission' })
  @ApiParam({ name: 'submissionId', description: 'Submission ID to scan' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Plagiarism scan completed successfully',
    type: PlagiarismDetectionResultDto
  })
  async scanForPlagiarism(
    @Param('submissionId') submissionId: string,
    @Body() options?: PlagiarismScanOptionsDto,
  ) {
    try {
      const result = await this.integrityService.runPlagiarismDetection(submissionId, options);
      return {
        success: true,
        data: result,
        message: 'Plagiarism scan completed successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Post('violations/report')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Create an academic integrity violation report' })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Violation report created successfully',
  })
  async createViolationReport(
    @Body() reportData: {
      studentId: string;
      assessmentId: string;
      submissionId?: string;
      violationType: string;
      description: string;
      evidence?: any[];
    },
    @Request() req: any,
  ) {
    try {
      const result = await this.integrityService.createViolationReport({
        ...reportData,
        reportedBy: req.user.id,
      });
      return {
        success: true,
        data: result,
        message: 'Violation report created successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Get('statistics/:sectionId')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Get integrity statistics for a section' })
  @ApiParam({ name: 'sectionId', description: 'Section ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Integrity statistics retrieved successfully',
  })
  async getIntegrityStatistics(@Param('sectionId') sectionId: string) {
    try {
      const result = await this.integrityService.getIntegrityStatistics(sectionId);
      return {
        success: true,
        data: result,
        message: 'Integrity statistics retrieved successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Get('reports/generate')
  @Roles('admin')
  @ApiOperation({ summary: 'Generate institutional integrity report' })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  @ApiQuery({ name: 'departmentId', required: false, type: String })
  @ApiQuery({ name: 'courseId', required: false, type: String })
  @ApiQuery({ name: 'violationType', required: false, type: String })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Integrity report generated successfully',
  })
  async generateIntegrityReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('departmentId') departmentId?: string,
    @Query('courseId') courseId?: string,
    @Query('violationType') violationType?: string,
  ) {
    try {
      const filters = {
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        departmentId,
        courseId,
        violationType,
      };

      const result = await this.integrityService.generateIntegrityReport(filters);
      return {
        success: true,
        data: result,
        message: 'Integrity report generated successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  // Peer Assessment Endpoints
  @Post('peer-assessment/:assessmentId/setup')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Set up peer assessment for an assignment' })
  @ApiParam({ name: 'assessmentId', description: 'Assessment ID' })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Peer assessment setup created successfully',
  })
  async setupPeerAssessment(
    @Param('assessmentId') assessmentId: string,
    @Body() setup: any,
  ) {
    try {
      const result = await this.peerAssessmentService.createPeerAssessment(assessmentId, setup);
      return {
        success: true,
        data: result,
        message: 'Peer assessment setup created successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Post('peer-assessment/:peerAssessmentId/assign')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Assign reviews to students' })
  @ApiParam({ name: 'peerAssessmentId', description: 'Peer Assessment ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Review assignments created successfully',
  })
  async assignPeerReviews(@Param('peerAssessmentId') peerAssessmentId: string) {
    try {
      const result = await this.peerAssessmentService.assignReviews(peerAssessmentId);
      return {
        success: true,
        data: result,
        message: 'Review assignments created successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Post('peer-assessment/review/submit')
  @Roles('student', 'faculty', 'admin')
  @ApiOperation({ summary: 'Submit a peer review' })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Peer review submitted successfully',
  })
  async submitPeerReview(
    @Body() reviewData: {
      peerAssessmentId: string;
      submissionId: string;
      criteriaScores: any[];
      overallComments: string;
      strengthsComments: string;
      improvementsComments: string;
      timeSpentMinutes: number;
    },
    @Request() req: any,
  ) {
    try {
      const result = await this.peerAssessmentService.submitPeerReview({
        ...reviewData,
        reviewerId: req.user.id,
      });
      return {
        success: true,
        data: result,
        message: 'Peer review submitted successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Get('peer-assessment/:peerAssessmentId/results/:studentId')
  @Roles('faculty', 'admin', 'student')
  @ApiOperation({ summary: 'Get peer assessment results for a student' })
  @ApiParam({ name: 'peerAssessmentId', description: 'Peer Assessment ID' })
  @ApiParam({ name: 'studentId', description: 'Student ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Peer assessment results retrieved successfully',
  })
  async getPeerAssessmentResults(
    @Param('peerAssessmentId') peerAssessmentId: string,
    @Param('studentId') studentId: string,
    @Request() req: any,
  ) {
    try {
      // Check if user has permission to view these results
      if (req.user.role === 'student' && req.user.studentId !== studentId) {
        return {
          success: false,
          message: 'Unauthorized to view other students\' results',
        };
      }

      const result = await this.peerAssessmentService.calculatePeerAssessmentResults(
        peerAssessmentId,
        studentId,
      );
      return {
        success: true,
        data: result,
        message: 'Peer assessment results retrieved successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }
}