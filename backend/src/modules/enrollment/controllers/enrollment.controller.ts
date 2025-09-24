import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  HttpCode, 
  HttpStatus 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EnrollmentService } from '../services/enrollment-core.service';
import { PriorityType, EnrollmentStatus } from '@prisma/client';

@ApiTags('enrollment')
@Controller('enrollment')
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create new enrollment' })
  async createEnrollment(
    @Body() createEnrollmentDto: {
      studentId: string;
      sectionId: string;
      bypassValidation?: boolean;
      bypassReason?: string;
      allowWaitlist?: boolean;
      priorityType?: PriorityType;
    }
  ) {
    return this.enrollmentService.createEnrollment(createEnrollmentDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get enrollment by ID' })
  async getEnrollment(
    @Param('id') id: string
  ) {
    return this.enrollmentService.getEnrollment(id);
  }

  @Put(':id/drop')
  @ApiOperation({ summary: 'Drop enrollment' })
  async dropEnrollment(
    @Param('id') id: string,
    @Body() dropDto?: { reason?: string }
  ) {
    return this.enrollmentService.dropEnrollment(id, dropDto?.reason);
  }

  @Get('student/:studentId')
  @ApiOperation({ summary: 'Get enrollments for a student' })
  async getStudentEnrollments(
    @Param('studentId') studentId: string,
    @Query('semesterId') semesterId?: string
  ) {
    return this.enrollmentService.getStudentEnrollments(studentId, semesterId);
  }

  @Get('section/:sectionId')
  @ApiOperation({ summary: 'Get enrollments for a section' })
  async getSectionEnrollments(
    @Param('sectionId') sectionId: string
  ) {
    return this.enrollmentService.getSectionEnrollments(sectionId);
  }

  @Get('section/:sectionId/waitlist')
  @ApiOperation({ summary: 'Get waitlist for a section' })
  async getSectionWaitlist(
    @Param('sectionId') sectionId: string
  ) {
    return this.enrollmentService.getSectionWaitlist(sectionId);
  }

  @Get('student/:studentId/waitlist')
  @ApiOperation({ summary: 'Get waitlist entries for a student' })
  async getStudentWaitlist(
    @Param('studentId') studentId: string
  ) {
    return this.enrollmentService.getStudentWaitlist(studentId);
  }

  @Delete('waitlist/:waitlistId')
  @ApiOperation({ summary: 'Remove student from waitlist' })
  async removeFromWaitlist(
    @Param('waitlistId') waitlistId: string,
    @Body() removeDto?: { reason?: string }
  ) {
    return this.enrollmentService.removeFromWaitlist(waitlistId, removeDto?.reason);
  }
}