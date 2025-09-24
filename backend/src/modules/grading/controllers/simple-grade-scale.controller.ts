import { Controller, Get, Query } from '@nestjs/common';
import { GradeScaleService } from '../services/grade-scale.service';

@Controller('grade-scales')
export class GradeScaleController {
  constructor(private readonly gradeScaleService: GradeScaleService) {}

  @Get('standard')
  getStandardScale() {
    return this.gradeScaleService.getGradeScales();
  }

  @Get('calculate-letter-grade')
  calculateLetterGrade(
    @Query('points') points: string,
    @Query('maxPoints') maxPoints: string,
  ) {
    const pointsNum = parseFloat(points);
    const maxPointsNum = parseFloat(maxPoints);
    
    if (isNaN(pointsNum) || isNaN(maxPointsNum)) {
      return { error: 'Invalid points or maxPoints' };
    }

    const percentage = (pointsNum / maxPointsNum) * 100;
    return this.gradeScaleService.getLetterGrade(percentage);
  }

  @Get('calculate-gpa')
  calculateGPA(@Query('percentage') percentage: string) {
    const percentageNum = parseFloat(percentage);
    if (isNaN(percentageNum)) {
      return { error: 'Invalid percentage' };
    }
    return this.gradeScaleService.getGpaPoints(percentageNum);
  }
}