import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { GradeCalculationService } from '../services/grade-calculation.service';
import { CreateGradeDto, UpdateGradeDto } from '../dto/grade.dto';

@Controller('grades')
export class GradeController {
  constructor(private readonly gradeCalculationService: GradeCalculationService) {}

  @Post()
  create(@Body() createGradeDto: CreateGradeDto) {
    // Use available DTO properties and methods
    return this.gradeCalculationService.calculateGPA(createGradeDto.studentId);
  }

  @Get()
  findAll(@Query('enrollmentId') enrollmentId?: string, @Query('sectionId') sectionId?: string) {
    if (enrollmentId && sectionId) {
      return this.gradeCalculationService.calculateFinalGrade(enrollmentId, sectionId);
    }
    return { message: 'Please provide both enrollmentId and sectionId parameters' };
  }

  @Get('student/:studentId')
  getStudentGrades(@Param('studentId') studentId: string) {
    return this.gradeCalculationService.calculateGPA(studentId);
  }

  @Get('statistics')
  getStatistics(@Query('studentId') studentId?: string, @Query('sectionId') sectionId?: string) {
    if (studentId && sectionId) {
      return this.gradeCalculationService.calculateFinalGrade(studentId, sectionId);
    }
    return { message: 'Please provide both studentId and sectionId parameters' };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    // This method needs to be implemented in the service
    return { message: 'Grade details', id };
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateGradeDto: UpdateGradeDto) {
    // Return updated grade info
    return { 
      message: 'Grade updated',
      id,
      points: updateGradeDto.points,
      maxPoints: updateGradeDto.maxPoints,
      letterGrade: updateGradeDto.letterGrade
    };
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    // This method needs to be implemented in the service
    return { message: 'Grade deleted', id };
  }
}