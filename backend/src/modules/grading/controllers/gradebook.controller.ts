import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { GradebookService } from '../services/gradebook.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import {
  GetGradebookResponseDto,
  BulkGradeUpdateDto,
  GradeStatisticsDto,
  ExportFormatDto,
  GradebookQueryDto,
} from '../dto/gradebook.dto';

@ApiTags('Gradebook')
@Controller('grading/gradebook')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class GradebookController {
  constructor(private readonly gradebookService: GradebookService) {}

  @Get(':sectionId')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Get complete grade book for a section' })
  @ApiParam({ name: 'sectionId', description: 'Section ID' })
  @ApiQuery({ name: 'includeDropped', required: false, type: Boolean, description: 'Include dropped students' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Grade book retrieved successfully',
    type: GetGradebookResponseDto,
  })
  async getGradeBook(
    @Param('sectionId') sectionId: string,
    @Query() query: GradebookQueryDto,
  ) {
    try {
      const result = await this.gradebookService.getGradeBook(
        sectionId,
        query.includeDropped || false,
      );
      return {
        success: true,
        data: result,
        message: 'Grade book retrieved successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Post(':sectionId/bulk-update')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Bulk update grades for an assessment' })
  @ApiParam({ name: 'sectionId', description: 'Section ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Grades updated successfully',
  })
  async bulkUpdateGrades(
    @Param('sectionId') sectionId: string,
    @Body() bulkUpdate: BulkGradeUpdateDto,
    @Request() req: any,
  ) {
    try {
      await this.gradebookService.bulkUpdateGrades(
        sectionId,
        bulkUpdate,
        req.user.id,
        req.ip,
      );
      return {
        success: true,
        message: 'Grades updated successfully',
        data: {
          updatedCount: bulkUpdate.grades.length,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Get(':sectionId/export')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Export grade book data' })
  @ApiParam({ name: 'sectionId', description: 'Section ID' })
  @ApiQuery({ name: 'format', required: false, enum: ['csv', 'json'], description: 'Export format' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Grade book exported successfully',
  })
  async exportGradeBook(
    @Param('sectionId') sectionId: string,
    @Query() query: ExportFormatDto,
  ) {
    try {
      const result = await this.gradebookService.exportGradeBook(
        sectionId,
        query.format || 'csv',
      );
      return {
        success: true,
        data: result,
        message: 'Grade book exported successfully',
        format: query.format || 'csv',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Get(':sectionId/statistics')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Get grade statistics for a section' })
  @ApiParam({ name: 'sectionId', description: 'Section ID' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Grade statistics retrieved successfully',
    type: GradeStatisticsDto,
  })
  async getGradeStatistics(@Param('sectionId') sectionId: string) {
    try {
      const result = await this.gradebookService.getGradeStatistics(sectionId);
      return {
        success: true,
        data: result,
        message: 'Grade statistics retrieved successfully',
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