import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  BadRequestException,
  Request,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { Roles } from '../../shared/decorators/roles.decorator';
import { StudentService } from './student.service';
import { ImportExportService } from './services/import-export.service';
import {
  CreateStudentDto,
  UpdateStudentDto,
  StudentSearchDto,
  StudentResponseDto,
  StudentImportDto,
  StudentExportDto,
  StudentFileUploadDto,
  StudentBulkActionDto,
} from './dto/student.dto';
import {
  CreateAcademicRecordDto,
  UpdateAcademicRecordDto,
  AcademicRecordResponseDto,
} from './dto/academic-record.dto';
import {
  CreateTranscriptDto,
  TranscriptResponseDto,
} from './dto/transcript.dto';
import { AcademicStanding } from '@prisma/client';

@ApiTags('students')
@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class StudentController {
  constructor(
    private readonly studentService: StudentService,
    private readonly importExportService: ImportExportService,
  ) {}

  // CRUD Operations
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Create a new student' })
  @ApiResponse({
    status: 201,
    description: 'Student successfully created',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 409, description: 'Student already exists' })
  async create(@Body() createStudentDto: CreateStudentDto): Promise<StudentResponseDto> {
    return this.studentService.createStudent(createStudentDto);
  }

  @Get()
  @Roles('ADMIN', 'REGISTRAR', 'FACULTY')
  @ApiOperation({ summary: 'Get all students with search and pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 10)' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search term' })
  @ApiQuery({ name: 'departmentId', required: false, type: String, description: 'Filter by department' })
  @ApiQuery({ name: 'programId', required: false, type: String, description: 'Filter by program' })
  @ApiQuery({ name: 'status', required: false, enum: ['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED', 'WITHDRAWN'], description: 'Filter by status' })
  @ApiQuery({ name: 'admissionType', required: false, enum: ['REGULAR', 'TRANSFER', 'INTERNATIONAL', 'GRADUATE'], description: 'Filter by admission type' })
  @ApiQuery({ name: 'enrollmentType', required: false, enum: ['FULL_TIME', 'PART_TIME', 'ONLINE', 'HYBRID'], description: 'Filter by enrollment type' })
  @ApiQuery({ name: 'academicStanding', required: false, enum: ['GOOD_STANDING', 'PROBATION', 'SUSPENSION', 'DISMISSAL'], description: 'Filter by academic standing' })
  @ApiQuery({ name: 'sortBy', required: false, type: String, description: 'Sort field (default: createdAt)' })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'], description: 'Sort order (default: desc)' })
  @ApiResponse({
    status: 200,
    description: 'List of students retrieved successfully',
    type: [StudentResponseDto],
  })
  async findAll(@Query() searchDto: StudentSearchDto) {
    return this.studentService.searchStudents(searchDto);
  }

  @Get(':id')
  @Roles('ADMIN', 'REGISTRAR', 'FACULTY', 'STUDENT')
  @ApiOperation({ summary: 'Get student by ID' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student found',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async findOne(@Param('id') id: string): Promise<StudentResponseDto> {
    return this.studentService.getStudentById(id);
  }

  @Patch(':id')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Update student information' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student updated successfully',
    type: StudentResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async update(
    @Param('id') id: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ): Promise<StudentResponseDto> {
    return this.studentService.updateStudent(id, updateStudentDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles('ADMIN')
  @ApiOperation({ summary: 'Soft delete student' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({ status: 204, description: 'Student deleted successfully' })
  @ApiResponse({ status: 404, description: 'Student not found' })
  async remove(@Param('id') id: string): Promise<void> {
    await this.studentService.deleteStudent(id);
  }

  // Academic Records Management
  @Post(':id/academic-records')
  @HttpCode(HttpStatus.CREATED)
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Add academic record for student' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 201,
    description: 'Academic record created successfully',
    type: AcademicRecordResponseDto,
  })
  async addAcademicRecord(
    @Param('id') studentId: string,
    @Body() createAcademicRecordDto: CreateAcademicRecordDto,
  ): Promise<AcademicRecordResponseDto> {
    return this.studentService.addAcademicRecord(studentId, createAcademicRecordDto);
  }

  @Get(':id/academic-records')
  @Roles('ADMIN', 'REGISTRAR', 'FACULTY', 'STUDENT')
  @ApiOperation({ summary: 'Get student academic records' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Academic records retrieved successfully',
    type: [AcademicRecordResponseDto],
  })
  async getAcademicRecords(@Param('id') studentId: string): Promise<AcademicRecordResponseDto[]> {
    return this.studentService.getStudentAcademicRecords(studentId);
  }

  @Patch('academic-records/:recordId')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Update academic record' })
  @ApiParam({ name: 'recordId', description: 'Academic Record ID' })
  @ApiResponse({
    status: 200,
    description: 'Academic record updated successfully',
    type: AcademicRecordResponseDto,
  })
  async updateAcademicRecord(
    @Param('recordId') recordId: string,
    @Body() updateAcademicRecordDto: UpdateAcademicRecordDto,
  ): Promise<AcademicRecordResponseDto> {
    return this.studentService.updateAcademicRecord(recordId, updateAcademicRecordDto);
  }

  @Post(':id/calculate-gpa')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Calculate and update student GPA' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'GPA calculated and updated successfully',
    type: StudentResponseDto,
  })
  async calculateGpa(@Param('id') studentId: string): Promise<StudentResponseDto> {
    return this.studentService.calculateAndUpdateGpa(studentId);
  }

  @Post(':id/update-academic-standing')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Update student academic standing' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Academic standing updated successfully',
    type: StudentResponseDto,
  })
  async updateAcademicStanding(
    @Param('id') studentId: string,
    @Body('standing') standing: AcademicStanding,
    @Body('reason') reason?: string,
  ): Promise<StudentResponseDto> {
    await this.studentService.updateAcademicStanding(studentId, standing, reason);
    return this.studentService.getStudentById(studentId);
  }

  @Post(':id/calculate-gpa')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Calculate and update cumulative GPA for student' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Cumulative GPA calculated and updated successfully',
    schema: {
      type: 'object',
      properties: {
        cumulativeGPA: { type: 'number' },
        totalCredits: { type: 'number' },
      },
    },
  })
  async calculateCumulativeGPA(
    @Param('id') studentId: string,
    @Request() req: any,
  ): Promise<{ cumulativeGPA: number; totalCredits: number }> {
    const updatedBy = req.user?.id || 'system';
    return this.studentService.calculateAndUpdateCumulativeGPA(studentId, updatedBy);
  }

  @Get(':id/academic-summary')
  @Roles('ADMIN', 'REGISTRAR', 'FACULTY', 'STUDENT')
  @ApiOperation({ summary: 'Get academic summary for student' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Academic summary retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        currentGPA: { type: 'number' },
        cumulativeGPA: { type: 'number' },
        totalCredits: { type: 'number' },
        completedCredits: { type: 'number' },
        academicStanding: { type: 'string', enum: ['GOOD_STANDING', 'PROBATION', 'SUSPENSION', 'DISMISSAL'] },
        semesterRecords: { type: 'number' },
        lastSemesterGPA: { type: 'number', nullable: true },
      },
    },
  })
  async getAcademicSummary(@Param('id') studentId: string): Promise<{
    currentGPA: number;
    cumulativeGPA: number;
    totalCredits: number;
    completedCredits: number;
    academicStanding: AcademicStanding;
    semesterRecords: number;
    lastSemesterGPA?: number;
  }> {
    return this.studentService.getAcademicSummary(studentId);
  }

  // File Upload Operations
  @Post(':id/profile-photo')
  @UseInterceptors(FileInterceptor('photo'))
  @ApiConsumes('multipart/form-data')
  @Roles('ADMIN', 'REGISTRAR', 'STUDENT')
  @ApiOperation({ summary: 'Upload student profile photo' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({ status: 200, description: 'Profile photo uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file format or size' })
  async uploadProfilePhoto(
    @Param('id') studentId: string,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({ fileType: /(jpg|jpeg|png|gif)$/i }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() uploadDto: StudentFileUploadDto,
  ) {
    return this.studentService.uploadProfilePhoto(studentId, file, uploadDto);
  }

  @Post(':id/documents')
  @UseInterceptors(FilesInterceptor('documents', 10))
  @ApiConsumes('multipart/form-data')
  @Roles('ADMIN', 'REGISTRAR', 'STUDENT')
  @ApiOperation({ summary: 'Upload student documents' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({ status: 200, description: 'Documents uploaded successfully' })
  @ApiResponse({ status: 400, description: 'Invalid file format or size' })
  async uploadDocuments(
    @Param('id') studentId: string,
    @UploadedFiles(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB per file
          new FileTypeValidator({ fileType: /(pdf|doc|docx|jpg|jpeg|png)$/i }),
        ],
      }),
    )
    files: Express.Multer.File[],
    @Body() uploadDto: StudentFileUploadDto,
  ) {
    return this.studentService.uploadDocuments(studentId, files, uploadDto);
  }

  @Get(':id/documents')
  @Roles('ADMIN', 'REGISTRAR', 'FACULTY', 'STUDENT')
  @ApiOperation({ summary: 'Get student documents' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({ status: 200, description: 'Documents retrieved successfully' })
  async getDocuments(@Param('id') studentId: string) {
    return this.studentService.getStudentDocuments(studentId);
  }

  // Transcript Operations
  @Post(':id/transcripts')
  @HttpCode(HttpStatus.CREATED)
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Generate student transcript' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 201,
    description: 'Transcript generated successfully',
    type: TranscriptResponseDto,
  })
  async generateTranscript(
    @Param('id') studentId: string,
    @Body() createTranscriptDto: CreateTranscriptDto,
    @Request() req: any,
  ): Promise<TranscriptResponseDto> {
    const requestedBy = req.user?.id || 'system';
    return this.studentService.generateTranscript(studentId, createTranscriptDto, requestedBy);
  }

  @Get(':id/transcripts')
  @Roles('ADMIN', 'REGISTRAR', 'STUDENT')
  @ApiOperation({ summary: 'Get student transcripts' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Transcripts retrieved successfully',
    type: [TranscriptResponseDto],
  })
  async getTranscripts(@Param('id') studentId: string): Promise<TranscriptResponseDto[]> {
    return this.studentService.getStudentTranscripts(studentId);
  }

  @Get('transcripts/:transcriptId/download')
  @Roles('ADMIN', 'REGISTRAR', 'STUDENT')
  @ApiOperation({ summary: 'Download transcript PDF' })
  @ApiParam({ name: 'transcriptId', description: 'Transcript ID' })
  @ApiResponse({ status: 200, description: 'Transcript PDF downloaded successfully' })
  async downloadTranscript(@Param('transcriptId') transcriptId: string) {
    return this.studentService.downloadTranscript(transcriptId);
  }

  // Bulk Operations
  @Post('bulk-actions')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Perform bulk actions on students' })
  @ApiResponse({ status: 200, description: 'Bulk action completed successfully' })
  async bulkActions(@Body() bulkActionDto: StudentBulkActionDto) {
    return this.studentService.performBulkAction(bulkActionDto);
  }

  // Advanced Search and Analytics
  @Get('analytics/enrollment-stats')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Get enrollment statistics' })
  @ApiResponse({ status: 200, description: 'Enrollment statistics retrieved successfully' })
  async getEnrollmentStats() {
    return this.studentService.getEnrollmentStatistics();
  }

  @Get('analytics/academic-performance')
  @Roles('ADMIN', 'REGISTRAR', 'FACULTY')
  @ApiOperation({ summary: 'Get academic performance analytics' })
  @ApiQuery({ name: 'departmentId', required: false, type: String })
  @ApiQuery({ name: 'programId', required: false, type: String })
  @ApiQuery({ name: 'semester', required: false, type: String })
  @ApiResponse({ status: 200, description: 'Academic performance analytics retrieved successfully' })
  async getAcademicPerformanceAnalytics(@Query() filters: any) {
    return this.studentService.getAcademicPerformanceAnalytics(filters);
  }

  @Get('search/advanced')
  @Roles('ADMIN', 'REGISTRAR', 'FACULTY')
  @ApiOperation({ summary: 'Advanced student search with complex filters' })
  @ApiQuery({ name: 'query', required: true, type: String, description: 'Search query' })
  @ApiQuery({ name: 'filters', required: false, type: String, description: 'JSON string of advanced filters' })
  @ApiResponse({ status: 200, description: 'Advanced search results retrieved successfully' })
  async advancedSearch(
    @Query('query') query: string,
    @Query('filters') filters?: string,
  ) {
    const parsedFilters = filters ? JSON.parse(filters) : {};
    return this.studentService.advancedSearch(query, parsedFilters);
  }

  // Status Management
  @Patch(':id/status')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Update student status' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student status updated successfully',
    type: StudentResponseDto,
  })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('reason') reason?: string,
  ): Promise<StudentResponseDto> {
    return this.studentService.updateStudentStatus(id, status, reason);
  }

  @Post(':id/activate')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Activate student account' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student activated successfully',
    type: StudentResponseDto,
  })
  async activate(@Param('id') id: string): Promise<StudentResponseDto> {
    return this.studentService.activateStudent(id);
  }

  @Post(':id/deactivate')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Deactivate student account' })
  @ApiParam({ name: 'id', description: 'Student ID' })
  @ApiResponse({
    status: 200,
    description: 'Student deactivated successfully',
    type: StudentResponseDto,
  })
  async deactivate(
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ): Promise<StudentResponseDto> {
    return this.studentService.deactivateStudent(id, reason);
  }

  // Import/Export Operations
  @Post('import')
  @Roles('ADMIN', 'REGISTRAR')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Import students from CSV/Excel file' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 200, description: 'Students imported successfully' })
  async importStudents(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }), // 5MB
          new FileTypeValidator({ 
            fileType: /(csv|vnd\.openxmlformats-officedocument\.spreadsheetml\.sheet)$/ 
          }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() importDto: StudentImportDto,
  ) {
    try {
      let rawData: any[] = [];

      // Parse file based on type
      if (file.mimetype.includes('csv')) {
        rawData = await this.importExportService.parseCsv(file.buffer);
      } else if (file.mimetype.includes('spreadsheet')) {
        rawData = await this.importExportService.parseExcel(file.buffer);
      } else {
        throw new BadRequestException('Unsupported file format. Please use CSV or Excel files.');
      }

      // Process and validate data
      const results = {
        success: 0,
        failed: 0,
        errors: [],
        totalRows: rawData.length,
      };

      for (let i = 0; i < rawData.length; i++) {
        const validation = this.importExportService.validateAndTransformStudentData(rawData[i], i + 1);
        
        if (!validation.isValid) {
          results.failed++;
          results.errors.push({
            row: i + 1,
            data: rawData[i],
            errors: validation.errors,
          });
          
          if (!importDto.skipInvalidRows) {
            break; // Stop processing if skipInvalidRows is false
          }
        } else {
          try {
            await this.studentService.createStudent(validation.data);
            results.success++;
          } catch (error) {
            results.failed++;
            results.errors.push({
              row: i + 1,
              data: rawData[i],
              errors: [error.message],
            });
            
            if (!importDto.skipInvalidRows) {
              break;
            }
          }
        }
      }

      return {
        success: true,
        message: `Import completed. ${results.success} students imported successfully, ${results.failed} failed.`,
        results,
      };
    } catch (error) {
      return {
        success: false,
        message: `Import failed: ${error.message}`,
        results: null,
      };
    }
  }

  @Post('export')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Export students to CSV/Excel file' })
  @ApiResponse({ status: 200, description: 'Export file generated successfully' })
  async exportStudents(@Body() exportDto: StudentExportDto) {
    // Get students based on filters
    const searchDto = exportDto.filters || {};
    const studentList = await this.studentService.searchStudents({
      ...searchDto,
      page: 1,
      limit: 10000, // Large limit for export
    });

    let buffer: Buffer;
    let contentType: string;
    let filename: string;

    // Generate file based on format
    if (exportDto.format === 'csv') {
      buffer = await this.importExportService.generateCsvExport(
        studentList.students,
        exportDto.fields,
      );
      contentType = 'text/csv';
      filename = `students_export_${Date.now()}.csv`;
    } else if (exportDto.format === 'xlsx') {
      buffer = await this.importExportService.generateExcelExport(
        studentList.students,
        exportDto.fields,
      );
      contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      filename = `students_export_${Date.now()}.xlsx`;
    } else {
      throw new BadRequestException('Invalid export format. Supported formats: csv, xlsx');
    }

    return {
      success: true,
      filename,
      contentType,
      data: buffer.toString('base64'), // Return as base64 for now
    };
  }

  @Get('import/template')
  @Roles('ADMIN', 'REGISTRAR')
  @ApiOperation({ summary: 'Download CSV template for student import' })
  @ApiResponse({ status: 200, description: 'CSV template downloaded successfully' })
  async getImportTemplate() {
    const template = this.importExportService.getSampleCsvTemplate();
    
    return {
      success: true,
      filename: 'student_import_template.csv',
      contentType: 'text/csv',
      data: Buffer.from(template).toString('base64'),
    };
  }

  // Method aliases for backwards compatibility with tests
  createStudent = this.create;
  getAllStudents = this.findAll;
  getStudentById = this.findOne;
  updateStudent = this.update;
  deleteStudent = this.remove;
  searchStudents = this.findAll;
}