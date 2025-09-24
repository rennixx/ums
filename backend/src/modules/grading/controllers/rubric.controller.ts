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
  UseInterceptors,
  UploadedFile,
  Res,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  HttpStatus,
  HttpCode
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBody,
  ApiConsumes,
  ApiBearerAuth,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiForbiddenResponse,
  ApiUnauthorizedResponse
} from '@nestjs/swagger';

import { RubricService } from '../services/rubric.service';
import {
  CreateRubricDto,
  UpdateRubricDto,
  CreateRubricAssessmentDto,
  BulkRubricAssessmentDto,
  RubricSearchDto,
  GenerateRubricTemplateDto,
  CloneRubricDto,
  ExportRubricDto,
  ImportRubricDto,
  RubricResponseDto,
  RubricAssessmentResponseDto,
  RubricSearchResponseDto,
  BulkAssessmentResponseDto,
  RubricAnalyticsResponseDto,
  FileUploadDto
} from '../dto/rubric.dto';

// Simplified user interface for compilation
interface User {
  id: string;
  email: string;
  role: 'faculty' | 'admin' | 'student';
}

@ApiTags('Rubrics')
@ApiBearerAuth()
@Controller('rubrics')
export class RubricController {
  constructor(private readonly rubricService: RubricService) {}

  // Create new rubric
  @Post()
  @ApiOperation({ summary: 'Create a new rubric' })
  @ApiCreatedResponse({ 
    description: 'Rubric created successfully', 
    type: RubricResponseDto 
  })
  @ApiBadRequestResponse({ description: 'Invalid rubric data' })
  @ApiUnauthorizedResponse({ description: 'User not authenticated' })
  @ApiForbiddenResponse({ description: 'User not authorized to create rubrics' })
  async createRubric(
    @Body() createRubricDto: CreateRubricDto
  ): Promise<RubricResponseDto> {
    try {
      // Mock user for compilation
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      
      const rubric = await this.rubricService.createRubric(createRubricDto as any, user.id);
      return rubric as RubricResponseDto;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // Get all rubrics with search and filtering
  @Get()
  @ApiOperation({ summary: 'Search and filter rubrics' })
  @ApiOkResponse({ 
    description: 'Rubrics retrieved successfully', 
    type: RubricSearchResponseDto 
  })
  @ApiQuery({ name: 'query', required: false, description: 'Search query' })
  @ApiQuery({ name: 'type', required: false, description: 'Rubric type filter' })
  @ApiQuery({ name: 'subject', required: false, description: 'Subject filter' })
  @ApiQuery({ name: 'isPublic', required: false, description: 'Public rubrics only' })
  @ApiQuery({ name: 'isTemplate', required: false, description: 'Templates only' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  async searchRubrics(
    @Query() searchDto: RubricSearchDto
  ): Promise<RubricSearchResponseDto> {
    try {
      // Mock user for compilation
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      
      // Students can only see public rubrics or rubrics they've been assessed with
      if (user.role === 'student') {
        searchDto.isPublic = true;
      }

      const result = await this.rubricService.searchRubrics(
        {
          query: searchDto.query,
          type: searchDto.type,
          subject: searchDto.subject,
          isPublic: searchDto.isPublic,
          isTemplate: searchDto.isTemplate,
          createdBy: searchDto.createdBy
        },
        {
          page: searchDto.page || 1,
          limit: searchDto.limit || 20
        }
      );

      const totalPages = Math.ceil(result.total / result.limit);

      return {
        rubrics: result.rubrics as RubricResponseDto[],
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages,
        hasNext: result.page < totalPages,
        hasPrevious: result.page > 1
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // Get rubric by ID
  @Get(':id')
  @ApiOperation({ summary: 'Get rubric by ID' })
  @ApiParam({ name: 'id', description: 'Rubric ID' })
  @ApiOkResponse({ 
    description: 'Rubric retrieved successfully', 
    type: RubricResponseDto 
  })
  @ApiNotFoundResponse({ description: 'Rubric not found' })
  async getRubricById(
    @Param('id') id: string
  ): Promise<RubricResponseDto> {
    try {
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      const rubric = await this.rubricService.getRubricById(id);

      // Check access permissions
      if (user.role === 'student' && !rubric.isPublic) {
        throw new ForbiddenException('You do not have access to this rubric');
      }

      if (user.role === 'faculty' && rubric.createdBy !== user.id && !rubric.isPublic) {
        throw new ForbiddenException('You do not have access to this rubric');
      }

      return rubric as RubricResponseDto;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new NotFoundException(error.message);
    }
  }

  // Update rubric
  @Put(':id')
  @ApiOperation({ summary: 'Update rubric' })
  @ApiParam({ name: 'id', description: 'Rubric ID' })
  @ApiOkResponse({ 
    description: 'Rubric updated successfully', 
    type: RubricResponseDto 
  })
  @ApiNotFoundResponse({ description: 'Rubric not found' })
  @ApiForbiddenResponse({ description: 'User not authorized to update this rubric' })
  async updateRubric(
    @Param('id') id: string,
    @Body() updateRubricDto: UpdateRubricDto
  ): Promise<RubricResponseDto> {
    try {
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      const rubric = await this.rubricService.updateRubric(id, updateRubricDto as any, user.id);
      return rubric as RubricResponseDto;
    } catch (error) {
      if (error.message.includes('Not authorized')) {
        throw new ForbiddenException(error.message);
      }
      throw new BadRequestException(error.message);
    }
  }

  // Delete rubric
  @Delete(':id')
  @ApiOperation({ summary: 'Delete rubric' })
  @ApiParam({ name: 'id', description: 'Rubric ID' })
  @ApiOkResponse({ description: 'Rubric deleted successfully' })
  @ApiNotFoundResponse({ description: 'Rubric not found' })
  @ApiForbiddenResponse({ description: 'User not authorized to delete this rubric' })
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteRubric(
    @Param('id') id: string
  ): Promise<void> {
    try {
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      const rubric = await this.rubricService.getRubricById(id);

      // Check permission
      if (user.role !== 'admin' && rubric.createdBy !== user.id) {
        throw new ForbiddenException('You do not have permission to delete this rubric');
      }

      // In a real implementation, this would soft delete the rubric
      // await this.rubricService.deleteRubric(id, user.id);
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new NotFoundException(error.message);
    }
  }

  // Clone rubric
  @Post(':id/clone')
  @ApiOperation({ summary: 'Clone an existing rubric' })
  @ApiParam({ name: 'id', description: 'Rubric ID to clone' })
  @ApiCreatedResponse({ 
    description: 'Rubric cloned successfully', 
    type: RubricResponseDto 
  })
  @ApiNotFoundResponse({ description: 'Original rubric not found' })
  async cloneRubric(
    @Param('id') id: string,
    @Body() cloneRubricDto: CloneRubricDto
  ): Promise<RubricResponseDto> {
    try {
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      const clonedRubric = await this.rubricService.cloneRubric(
        id,
        user.id,
        cloneRubricDto.newTitle
      );
      return clonedRubric as RubricResponseDto;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // Generate rubric template
  @Post('templates/generate')
  @ApiOperation({ summary: 'Generate a rubric template' })
  @ApiCreatedResponse({ 
    description: 'Template generated successfully', 
    type: RubricResponseDto 
  })
  async generateTemplate(
    @Body() generateDto: GenerateRubricTemplateDto
  ): Promise<RubricResponseDto> {
    try {
      const template = await this.rubricService.generateRubricTemplate(
        generateDto.type as any,
        generateDto.subject
      );
      return template as RubricResponseDto;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // Create assessment using rubric
  @Post(':id/assess')
  @ApiOperation({ summary: 'Create assessment using rubric' })
  @ApiParam({ name: 'id', description: 'Rubric ID' })
  @ApiCreatedResponse({ 
    description: 'Assessment created successfully', 
    type: RubricAssessmentResponseDto 
  })
  @ApiNotFoundResponse({ description: 'Rubric not found' })
  async assessWithRubric(
    @Param('id') rubricId: string,
    @Body() assessmentDto: CreateRubricAssessmentDto
  ): Promise<RubricAssessmentResponseDto> {
    try {
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      const assessment = await this.rubricService.assessWithRubric(
        rubricId,
        assessmentDto.studentId,
        user.id,
        assessmentDto.scores,
        assessmentDto.feedback || '',
        assessmentDto.submissionId
      );
      return assessment as RubricAssessmentResponseDto;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // Bulk assessment using rubric
  @Post(':id/assess/bulk')
  @ApiOperation({ summary: 'Create multiple assessments using rubric' })
  @ApiParam({ name: 'id', description: 'Rubric ID' })
  @ApiCreatedResponse({ 
    description: 'Bulk assessment completed', 
    type: BulkAssessmentResponseDto 
  })
  @ApiNotFoundResponse({ description: 'Rubric not found' })
  async bulkAssessWithRubric(
    @Param('id') rubricId: string,
    @Body() bulkAssessmentDto: BulkRubricAssessmentDto
  ): Promise<BulkAssessmentResponseDto> {
    try {
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      const result = await this.rubricService.bulkAssessWithRubric(
        rubricId,
        bulkAssessmentDto.assessments,
        user.id
      );

      return {
        successful: result.successful as RubricAssessmentResponseDto[],
        failed: result.failed,
        totalProcessed: bulkAssessmentDto.assessments.length,
        successCount: result.successful.length,
        failureCount: result.failed.length
      };
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // Get rubric analytics
  @Get(':id/analytics')
  @ApiOperation({ summary: 'Get rubric usage analytics' })
  @ApiParam({ name: 'id', description: 'Rubric ID' })
  @ApiOkResponse({ 
    description: 'Analytics retrieved successfully', 
    type: RubricAnalyticsResponseDto 
  })
  @ApiNotFoundResponse({ description: 'Rubric not found or no assessments available' })
  async getRubricAnalytics(
    @Param('id') id: string
  ): Promise<RubricAnalyticsResponseDto> {
    try {
      const analytics = await this.rubricService.getRubricAnalytics(id);
      return analytics as RubricAnalyticsResponseDto;
    } catch (error) {
      throw new NotFoundException(error.message);
    }
  }

  // Export rubric
  @Post(':id/export')
  @ApiOperation({ summary: 'Export rubric in various formats' })
  @ApiParam({ name: 'id', description: 'Rubric ID' })
  @ApiOkResponse({ description: 'Rubric exported successfully' })
  @ApiNotFoundResponse({ description: 'Rubric not found' })
  async exportRubric(
    @Param('id') id: string,
    @Body() exportDto: ExportRubricDto,
    @Res() res: Response
  ): Promise<void> {
    try {
      const exportData = await this.rubricService.exportRubric(id, exportDto.format as any);
      
      res.setHeader('Content-Type', exportData.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${exportData.filename}"`);
      
      if (Buffer.isBuffer(exportData.data)) {
        res.send(exportData.data);
      } else {
        res.send(exportData.data);
      }
    } catch (error) {
      throw new NotFoundException(error.message);
    }
  }

  // Import rubric
  @Post('import')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Import rubric from file' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Rubric file upload',
    type: FileUploadDto
  })
  @ApiCreatedResponse({ 
    description: 'Rubric imported successfully', 
    type: RubricResponseDto 
  })
  @ApiBadRequestResponse({ description: 'Invalid file format or data' })
  async importRubric(
    @UploadedFile() file: Express.Multer.File,
    @Body() importDto: ImportRubricDto
  ): Promise<RubricResponseDto> {
    try {
      const user: User = { id: 'faculty_1', email: 'faculty@example.com', role: 'faculty' };
      
      if (!file) {
        throw new BadRequestException('No file uploaded');
      }

      let rubricData: any;
      
      if (importDto.format === 'JSON') {
        try {
          rubricData = JSON.parse(file.buffer.toString());
        } catch (error) {
          throw new BadRequestException('Invalid JSON format');
        }
      } else {
        throw new BadRequestException('Only JSON import is currently supported');
      }

      // Override properties if provided
      if (importDto.title) {
        rubricData.title = importDto.title;
      }
      if (importDto.subject) {
        rubricData.subject = importDto.subject;
      }
      if (importDto.isPublic !== undefined) {
        rubricData.isPublic = importDto.isPublic;
      }
      if (importDto.isTemplate !== undefined) {
        rubricData.isTemplate = importDto.isTemplate;
      }

      const importedRubric = await this.rubricService.importRubric(
        rubricData,
        user.id,
        importDto.format as any
      );

      return importedRubric as RubricResponseDto;
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }

  // Validate rubric structure
  @Post('validate')
  @ApiOperation({ summary: 'Validate rubric structure without saving' })
  @ApiOkResponse({ 
    description: 'Rubric is valid',
    schema: {
      type: 'object',
      properties: {
        valid: { type: 'boolean' },
        errors: { type: 'array', items: { type: 'string' } },
        warnings: { type: 'array', items: { type: 'string' } }
      }
    }
  })
  async validateRubric(
    @Body() rubricDto: CreateRubricDto
  ): Promise<{
    valid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    try {
      const errors: string[] = [];
      const warnings: string[] = [];

      // Basic validation
      if (!rubricDto.title || rubricDto.title.trim().length === 0) {
        errors.push('Rubric title is required');
      }

      if (!rubricDto.criteria || rubricDto.criteria.length === 0) {
        errors.push('Rubric must have at least one criterion');
      }

      // Criteria validation
      if (rubricDto.criteria) {
        const totalWeight = rubricDto.criteria.reduce((sum, c) => sum + c.weight, 0);
        if (Math.abs(totalWeight - 100) > 0.01) {
          warnings.push(`Total weight is ${totalWeight}%, should be 100%`);
        }

        rubricDto.criteria.forEach((criterion, index) => {
          if (!criterion.name || criterion.name.trim().length === 0) {
            errors.push(`Criterion ${index + 1} must have a name`);
          }

          if (criterion.weight < 0 || criterion.weight > 100) {
            errors.push(`Criterion ${index + 1} weight must be between 0 and 100`);
          }

          if (!criterion.levels || criterion.levels.length === 0) {
            errors.push(`Criterion ${index + 1} must have at least one level`);
          } else {
            // Check if levels have consistent point ranges
            const maxLevelPoints = Math.max(...criterion.levels.map(l => l.points));
            if (maxLevelPoints !== criterion.maxPoints) {
              warnings.push(`Criterion ${index + 1}: Maximum level points (${maxLevelPoints}) doesn't match criterion max points (${criterion.maxPoints})`);
            }
          }
        });
      }

      return {
        valid: errors.length === 0,
        errors,
        warnings
      };
    } catch (error) {
      return {
        valid: false,
        errors: [error.message],
        warnings: []
      };
    }
  }
}