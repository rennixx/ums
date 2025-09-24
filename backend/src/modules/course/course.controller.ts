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
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { CourseService } from './course.service';
import {
  CreateCourseDto,
  UpdateCourseDto,
  CourseSearchDto,
  CourseResponseDto,
  CreatePrerequisiteDto,
  CreateCorequisiteDto,
  PrerequisiteValidationResult,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('courses')
@Controller('courses')
@UseGuards(JwtAuthGuard)
@UseInterceptors(ClassSerializerInterceptor)
@ApiBearerAuth()
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new course' })
  @ApiResponse({
    status: 201,
    description: 'Course has been successfully created.',
    type: CourseResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Course with this code already exists in the department.',
  })
  async create(@Body() createCourseDto: CreateCourseDto): Promise<CourseResponseDto> {
    return this.courseService.create(createCourseDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all courses with optional filtering' })
  @ApiResponse({
    status: 200,
    description: 'List of courses retrieved successfully.',
    type: [CourseResponseDto],
  })
  @ApiQuery({ name: 'departmentId', required: false, type: String })
  @ApiQuery({ name: 'level', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'semester', required: false, type: String })
  @ApiQuery({ name: 'includeSchedules', required: false, type: Boolean })
  async findAll(@Query() searchDto: CourseSearchDto): Promise<CourseResponseDto[]> {
    return this.courseService.findAll(searchDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a course by ID' })
  @ApiResponse({
    status: 200,
    description: 'Course retrieved successfully.',
    type: CourseResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found.',
  })
  async findOne(@Param('id') id: string): Promise<CourseResponseDto> {
    return this.courseService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a course' })
  @ApiResponse({
    status: 200,
    description: 'Course has been successfully updated.',
    type: CourseResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found.',
  })
  @ApiResponse({
    status: 409,
    description: 'Course with this code already exists in the department.',
  })
  async update(
    @Param('id') id: string,
    @Body() updateCourseDto: UpdateCourseDto,
  ): Promise<CourseResponseDto> {
    return this.courseService.update(id, updateCourseDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a course' })
  @ApiResponse({
    status: 200,
    description: 'Course has been successfully deleted.',
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found.',
  })
  async remove(@Param('id') id: string): Promise<{ message: string }> {
    await this.courseService.remove(id);
    return { message: 'Course deleted successfully' };
  }

  @Post(':id/prerequisites')
  @ApiOperation({ summary: 'Add prerequisites to a course' })
  @ApiResponse({
    status: 201,
    description: 'Prerequisites have been successfully added.',
  })
  @ApiResponse({
    status: 400,
    description: 'Adding prerequisite would create a circular dependency.',
  })
  @ApiResponse({
    status: 404,
    description: 'Course or prerequisite course not found.',
  })
  async addPrerequisites(
    @Param('id') courseId: string,
    @Body() createPrerequisiteDto: Omit<CreatePrerequisiteDto, 'courseId'>,
  ): Promise<{ message: string }> {
    await this.courseService.addPrerequisites({
      courseId,
      prerequisites: createPrerequisiteDto.prerequisites,
    });
    return { message: 'Prerequisites added successfully' };
  }

  @Post(':id/corequisites')
  @ApiOperation({ summary: 'Add corequisites to a course' })
  @ApiResponse({
    status: 201,
    description: 'Corequisites have been successfully added.',
  })
  @ApiResponse({
    status: 404,
    description: 'Course or corequisite course not found.',
  })
  async addCorequisites(
    @Param('id') courseId: string,
    @Body() createCorequisiteDto: Omit<CreateCorequisiteDto, 'courseId'>,
  ): Promise<{ message: string }> {
    await this.courseService.addCorequisites({
      courseId,
      corequisites: createCorequisiteDto.corequisites,
    });
    return { message: 'Corequisites added successfully' };
  }

  @Get(':id/prerequisites/validate/:studentId')
  @ApiOperation({ summary: 'Validate if a student meets course prerequisites' })
  @ApiResponse({
    status: 200,
    description: 'Prerequisite validation completed.',
    type: PrerequisiteValidationResult,
  })
  @ApiResponse({
    status: 404,
    description: 'Course not found.',
  })
  async validatePrerequisites(
    @Param('id') courseId: string,
    @Param('studentId') studentId: string,
  ): Promise<PrerequisiteValidationResult> {
    return this.courseService.validatePrerequisites(courseId, studentId);
  }
}