import { 
  Controller, 
  Post, 
  Get, 
  Body, 
  Param, 
  Query, 
  UseGuards, 
  Request, 
  Response,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  StreamableFile
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth, 
  ApiParam, 
  ApiQuery,
  ApiConsumes,
  ApiBody
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Express } from 'express';
import { ExportImportService } from '../services/export-import.service';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/guards/roles.guard';
import { Roles } from '../../auth/decorators/roles.decorator';
import {
  ExportOptionsDto,
  ImportOptionsDto,
  ImportValidationResultDto,
  BulkImportResultDto,
  ExportTemplateDto,
  BulkUpdateGradesDto,
  ExportHistoryOptionsDto,
  SyncOptionsDto,
  ExternalSyncResultDto,
  ExportResponseDto,
  TemplateRequestDto,
  ImportMappingDto
} from '../dto/export-import.dto';

@ApiTags('Grade Export/Import')
@Controller('grading/export-import')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ExportImportController {
  constructor(private readonly exportImportService: ExportImportService) {}

  @Post('export/:courseId')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Export grades for a course' })
  @ApiParam({ name: 'courseId', description: 'Course ID to export grades for' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Grades exported successfully',
    type: ExportResponseDto
  })
  @ApiBody({ type: ExportOptionsDto })
  async exportGrades(
    @Param('courseId') courseId: string,
    @Body() options: ExportOptionsDto,
    @Query('sectionId') sectionId?: string,
    @Response() res?: any
  ) {
    try {
      const result = await this.exportImportService.exportGrades(
        courseId,
        {
          format: options.format,
          includeStudentInfo: options.includeStudentInfo ?? true,
          includeAssessmentDetails: options.includeAssessmentDetails ?? true,
          includeStatistics: options.includeStatistics ?? false,
          includeComments: options.includeComments ?? true,
          dateRange: options.dateRange ? {
            startDate: options.dateRange.startDate,
            endDate: options.dateRange.endDate
          } : undefined,
          gradeTypes: options.gradeTypes,
          sections: options.sections
        },
        sectionId
      );

      if (res) {
        res.setHeader('Content-Type', result.mimeType);
        res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
        res.send(result.data);
      }

      return {
        success: true,
        data: {
          filename: result.filename,
          mimeType: result.mimeType,
          size: Buffer.isBuffer(result.data) ? result.data.length : result.data.length,
          exportDate: new Date(),
          recordCount: 0 // Would be calculated from actual data
        },
        message: 'Grades exported successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Post('import/:courseId/:sectionId')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Import grades from file' })
  @ApiParam({ name: 'courseId', description: 'Course ID to import grades for' })
  @ApiParam({ name: 'sectionId', description: 'Section ID to import grades for' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Grade import file',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary'
        },
        options: {
          type: 'string',
          description: 'JSON string of import options'
        }
      }
    }
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Grades imported successfully',
    type: BulkImportResultDto
  })
  @UseInterceptors(FileInterceptor('file'))
  async importGrades(
    @Param('courseId') courseId: string,
    @Param('sectionId') sectionId: string,
    @UploadedFile() file: Express.Multer.File,
    @Body('options') optionsJson?: string,
    @Request() req?: any
  ) {
    try {
      if (!file) {
        throw new BadRequestException('No file uploaded');
      }

      let options: ImportOptionsDto = {
        validateOnly: false,
        updateExisting: true,
        createMissing: false,
        facultyId: req.user?.id || ''
      };

      if (optionsJson) {
        try {
          const parsedOptions = JSON.parse(optionsJson);
          options = { ...options, ...parsedOptions };
        } catch (error) {
          throw new BadRequestException('Invalid options JSON format');
        }
      }

      const result = await this.exportImportService.importGrades(
        courseId,
        sectionId,
        file.buffer,
        file.originalname,
        options
      );

      return {
        success: true,
        data: result,
        message: 'Grades imported successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Post('validate/:courseId/:sectionId')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Validate import file without importing' })
  @ApiParam({ name: 'courseId', description: 'Course ID to validate import for' })
  @ApiParam({ name: 'sectionId', description: 'Section ID to validate import for' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'File validation completed',
    type: ImportValidationResultDto
  })
  @UseInterceptors(FileInterceptor('file'))
  async validateImportFile(
    @Param('courseId') courseId: string,
    @Param('sectionId') sectionId: string,
    @UploadedFile() file: Express.Multer.File,
    @Request() req?: any
  ) {
    try {
      if (!file) {
        throw new BadRequestException('No file uploaded');
      }

      const options: ImportOptionsDto = {
        validateOnly: true,
        facultyId: req.user?.id || ''
      };

      const result = await this.exportImportService.importGrades(
        courseId,
        sectionId,
        file.buffer,
        file.originalname,
        options
      );

      return {
        success: true,
        data: result,
        message: 'File validation completed'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Get('templates/:templateType')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Generate export/import template' })
  @ApiParam({ 
    name: 'templateType', 
    enum: ['BASIC_GRADES', 'DETAILED_GRADES', 'STUDENT_ROSTER', 'ASSESSMENT_SCORES'],
    description: 'Type of template to generate' 
  })
  @ApiQuery({ name: 'format', enum: ['CSV', 'EXCEL'], required: false })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Template generated successfully',
    type: ExportTemplateDto
  })
  async getTemplate(
    @Param('templateType') templateType: 'BASIC_GRADES' | 'DETAILED_GRADES' | 'STUDENT_ROSTER' | 'ASSESSMENT_SCORES',
    @Query('format') format: 'CSV' | 'EXCEL' = 'CSV'
  ) {
    try {
      const template = await this.exportImportService.generateExportTemplate(
        templateType,
        format
      );

      return {
        success: true,
        data: template,
        message: 'Template generated successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Post('templates/:templateType/download')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Download export/import template file' })
  @ApiParam({ 
    name: 'templateType', 
    enum: ['BASIC_GRADES', 'DETAILED_GRADES', 'STUDENT_ROSTER', 'ASSESSMENT_SCORES'],
    description: 'Type of template to download' 
  })
  @ApiBody({ type: TemplateRequestDto })
  async downloadTemplate(
    @Param('templateType') templateType: 'BASIC_GRADES' | 'DETAILED_GRADES' | 'STUDENT_ROSTER' | 'ASSESSMENT_SCORES',
    @Body() request: TemplateRequestDto,
    @Response() res?: any
  ) {
    try {
      const template = await this.exportImportService.generateExportTemplate(
        templateType,
        request.format || 'CSV'
      );

      const filename = `${template.name.toLowerCase().replace(/\s+/g, '-')}-template.${request.format?.toLowerCase() || 'csv'}`;

      if (request.format === 'EXCEL') {
        // Generate Excel template (simplified)
        const excelData = template.sampleData;
        const csvContent = this.convertToCSV(excelData);
        
        if (res) {
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
          res.send(csvContent); // In real implementation, would generate actual Excel
        }
      } else {
        // Generate CSV template
        const csvContent = this.convertToCSV(template.sampleData);
        
        if (res) {
          res.setHeader('Content-Type', 'text/csv');
          res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
          res.send(csvContent);
        }
      }

      return {
        success: true,
        message: 'Template downloaded successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Post('bulk-update')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Bulk update grades' })
  @ApiBody({ type: BulkUpdateGradesDto })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Bulk update completed',
    type: BulkImportResultDto
  })
  async bulkUpdateGrades(
    @Body() updateData: BulkUpdateGradesDto,
    @Request() req?: any
  ) {
    try {
      const result = await this.exportImportService.bulkUpdateGrades(
        updateData.updates,
        updateData.facultyId || req.user?.id
      );

      return {
        success: true,
        data: result,
        message: 'Bulk update completed successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Get('history/:courseId')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Export grade history and audit trail' })
  @ApiParam({ name: 'courseId', description: 'Course ID to export history for' })
  @ApiQuery({ name: 'studentId', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  @ApiQuery({ name: 'includeDeleted', required: false })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Grade history exported successfully'
  })
  async exportGradeHistory(
    @Param('courseId') courseId: string,
    @Query() query: ExportHistoryOptionsDto,
    @Response() res?: any
  ) {
    try {
      const result = await this.exportImportService.exportGradeHistory(
        courseId,
        query
      );

      if (res) {
        res.setHeader('Content-Type', result.mimeType);
        res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
        res.send(result.data);
      }

      return {
        success: true,
        message: 'Grade history exported successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Post('sync/:courseId')
  @Roles('admin')
  @ApiOperation({ summary: 'Synchronize with external systems' })
  @ApiParam({ name: 'courseId', description: 'Course ID to synchronize' })
  @ApiQuery({ name: 'systemType', enum: ['LMS', 'SIS', 'GRADEBOOK'] })
  @ApiBody({ type: SyncOptionsDto })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Synchronization completed',
    type: ExternalSyncResultDto
  })
  async syncWithExternalSystem(
    @Param('courseId') courseId: string,
    @Query('systemType') systemType: 'LMS' | 'SIS' | 'GRADEBOOK',
    @Body() options: SyncOptionsDto
  ) {
    try {
      const result = await this.exportImportService.syncWithExternalSystem(
        systemType,
        courseId,
        options
      );

      return {
        success: true,
        data: result,
        message: 'External synchronization completed'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Get('formats')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Get supported export/import formats' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Supported formats retrieved successfully'
  })
  async getSupportedFormats() {
    try {
      const formats = {
        export: [
          {
            format: 'CSV',
            description: 'Comma-Separated Values',
            mimeType: 'text/csv',
            extension: '.csv'
          },
          {
            format: 'EXCEL',
            description: 'Microsoft Excel Spreadsheet',
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            extension: '.xlsx'
          },
          {
            format: 'JSON',
            description: 'JavaScript Object Notation',
            mimeType: 'application/json',
            extension: '.json'
          },
          {
            format: 'XML',
            description: 'Extensible Markup Language',
            mimeType: 'application/xml',
            extension: '.xml'
          }
        ],
        import: [
          {
            format: 'CSV',
            description: 'Comma-Separated Values',
            mimeType: 'text/csv',
            extension: '.csv'
          },
          {
            format: 'EXCEL',
            description: 'Microsoft Excel Spreadsheet',
            mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            extension: '.xlsx'
          },
          {
            format: 'JSON',
            description: 'JavaScript Object Notation',
            mimeType: 'application/json',
            extension: '.json'
          }
        ]
      };

      return {
        success: true,
        data: formats,
        message: 'Supported formats retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  @Get('status/:jobId')
  @Roles('faculty', 'admin')
  @ApiOperation({ summary: 'Get batch processing status' })
  @ApiParam({ name: 'jobId', description: 'Batch job ID to check status' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Batch processing status retrieved'
  })
  async getBatchStatus(
    @Param('jobId') jobId: string
  ) {
    try {
      // In a real implementation, this would check job status from a queue/database
      const status = {
        jobId,
        status: 'COMPLETED',
        progress: 100,
        totalRecords: 150,
        processedRecords: 150,
        startedAt: new Date(),
        completedAt: new Date()
      };

      return {
        success: true,
        data: status,
        message: 'Batch status retrieved successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name
      };
    }
  }

  // Helper method for CSV conversion
  private convertToCSV(data: any[]): string {
    if (!data || data.length === 0) return '';
    
    const fields = Object.keys(data[0]);
    const csvRows = [];
    
    // Add header row
    csvRows.push(fields.map(field => `"${field}"`).join(','));
    
    // Add data rows
    data.forEach(row => {
      const values = fields.map(field => {
        const value = row[field] ?? '';
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    });
    
    return csvRows.join('\n');
  }
}