import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';

export interface CreateGradeScaleDto {
  name: string;
  description?: string;
  courseId?: string;
  type: string; // Will be 'LETTER', 'PERCENTAGE', etc.
  isDefault?: boolean;
  institutionWide?: boolean;
}

export interface GradeRangeDto {
  letter: string;
  symbol?: string;
  minPercentage: number;
  maxPercentage: number;
  gpaValue: number;
  qualityPoints: number;
  description?: string;
  passThreshold?: boolean;
  honorRoll?: boolean;
}

@Injectable()
export class GradeScaleService {
  constructor(private prisma: PrismaService) {}

  async createGradeScale(createDto: CreateGradeScaleDto) {
    return this.prisma.gradeScale.create({
      data: {
        name: createDto.name,
        description: createDto.description,
        type: createDto.type as any,
        isDefault: createDto.isDefault ?? false,
        isActive: true,
        institutionWide: createDto.institutionWide ?? false,
        createdBy: 'system', // TODO: Get from auth context
        courses: createDto.courseId ? {
          connect: { id: createDto.courseId }
        } : undefined,
      },
      include: {
        gradeRanges: true,
        courses: true,
      },
    });
  }

  async getGradeScales(courseId?: string) {
    return this.prisma.gradeScale.findMany({
      where: {
        isActive: true,
        ...(courseId && { 
          OR: [
            { courses: { some: { id: courseId } } },
            { institutionWide: true }
          ]
        }),
      },
      include: {
        gradeRanges: {
          orderBy: { minPercentage: 'desc' },
        },
        courses: true,
      },
    });
  }

  async getGradeScale(id: string) {
    return this.prisma.gradeScale.findUnique({
      where: { id },
      include: {
        gradeRanges: {
          orderBy: { minPercentage: 'desc' },
        },
        courses: true,
      },
    });
  }

  async updateGradeScale(id: string, updateDto: Partial<CreateGradeScaleDto>) {
    return this.prisma.gradeScale.update({
      where: { id },
      data: {
        name: updateDto.name,
        description: updateDto.description,
        isDefault: updateDto.isDefault,
        institutionWide: updateDto.institutionWide,
      },
      include: {
        gradeRanges: true,
        courses: true,
      },
    });
  }

  async deleteGradeScale(id: string) {
    return this.prisma.gradeScale.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async createGradeRange(gradeScaleId: string, rangeDto: GradeRangeDto) {
    return this.prisma.gradeRange.create({
      data: {
        gradeScaleId,
        letter: rangeDto.letter,
        symbol: rangeDto.symbol,
        minPercentage: rangeDto.minPercentage,
        maxPercentage: rangeDto.maxPercentage,
        gpaValue: rangeDto.gpaValue,
        qualityPoints: rangeDto.qualityPoints,
        description: rangeDto.description,
        passThreshold: rangeDto.passThreshold ?? false,
        honorRoll: rangeDto.honorRoll ?? false,
      },
    });
  }

  // Utility methods for grade conversion
  async getLetterGrade(percentage: number, gradeScaleId?: string): Promise<string> {
    let gradeScale;
    
    if (gradeScaleId) {
      gradeScale = await this.getGradeScale(gradeScaleId);
    } else {
      // Get default grade scale
      gradeScale = await this.prisma.gradeScale.findFirst({
        where: { isDefault: true, isActive: true },
        include: { gradeRanges: true },
      });
    }

    if (!gradeScale?.gradeRanges) {
      // Fallback to standard scale
      return this.getStandardLetterGrade(percentage);
    }

    const range = gradeScale.gradeRanges.find(
      (r) => percentage >= Number(r.minPercentage) && percentage <= Number(r.maxPercentage)
    );

    return range ? `${range.letter}${range.symbol || ''}` : 'F';
  }

  async getGpaPoints(percentage: number, gradeScaleId?: string): Promise<number> {
    let gradeScale;
    
    if (gradeScaleId) {
      gradeScale = await this.getGradeScale(gradeScaleId);
    } else {
      gradeScale = await this.prisma.gradeScale.findFirst({
        where: { isDefault: true, isActive: true },
        include: { gradeRanges: true },
      });
    }

    if (!gradeScale?.gradeRanges) {
      return this.getStandardGpaPoints(percentage);
    }

    const range = gradeScale.gradeRanges.find(
      (r) => percentage >= Number(r.minPercentage) && percentage <= Number(r.maxPercentage)
    );

    return range ? Number(range.gpaValue) : 0;
  }

  private getStandardLetterGrade(percentage: number): string {
    if (percentage >= 97) return 'A+';
    if (percentage >= 93) return 'A';
    if (percentage >= 90) return 'A-';
    if (percentage >= 87) return 'B+';
    if (percentage >= 83) return 'B';
    if (percentage >= 80) return 'B-';
    if (percentage >= 77) return 'C+';
    if (percentage >= 73) return 'C';
    if (percentage >= 70) return 'C-';
    if (percentage >= 67) return 'D+';
    if (percentage >= 63) return 'D';
    if (percentage >= 60) return 'D-';
    return 'F';
  }

  private getStandardGpaPoints(percentage: number): number {
    if (percentage >= 97) return 4.0;
    if (percentage >= 93) return 4.0;
    if (percentage >= 90) return 3.7;
    if (percentage >= 87) return 3.3;
    if (percentage >= 83) return 3.0;
    if (percentage >= 80) return 2.7;
    if (percentage >= 77) return 2.3;
    if (percentage >= 73) return 2.0;
    if (percentage >= 70) return 1.7;
    if (percentage >= 67) return 1.3;
    if (percentage >= 63) return 1.0;
    if (percentage >= 60) return 0.7;
    return 0.0;
  }

  // Create default grade scales
  async createDefaultGradeScales() {
    const defaultScales = [
      {
        name: 'Standard Letter Grades',
        description: 'Traditional A-F grading scale',
        type: 'LETTER',
        isDefault: true,
        institutionWide: true,
        ranges: [
          { letter: 'A', symbol: '+', minPercentage: 97, maxPercentage: 100, gpaValue: 4.0, qualityPoints: 4.0 },
          { letter: 'A', symbol: '', minPercentage: 93, maxPercentage: 96.99, gpaValue: 4.0, qualityPoints: 4.0 },
          { letter: 'A', symbol: '-', minPercentage: 90, maxPercentage: 92.99, gpaValue: 3.7, qualityPoints: 3.7 },
          { letter: 'B', symbol: '+', minPercentage: 87, maxPercentage: 89.99, gpaValue: 3.3, qualityPoints: 3.3 },
          { letter: 'B', symbol: '', minPercentage: 83, maxPercentage: 86.99, gpaValue: 3.0, qualityPoints: 3.0 },
          { letter: 'B', symbol: '-', minPercentage: 80, maxPercentage: 82.99, gpaValue: 2.7, qualityPoints: 2.7 },
          { letter: 'C', symbol: '+', minPercentage: 77, maxPercentage: 79.99, gpaValue: 2.3, qualityPoints: 2.3 },
          { letter: 'C', symbol: '', minPercentage: 73, maxPercentage: 76.99, gpaValue: 2.0, qualityPoints: 2.0 },
          { letter: 'C', symbol: '-', minPercentage: 70, maxPercentage: 72.99, gpaValue: 1.7, qualityPoints: 1.7 },
          { letter: 'D', symbol: '+', minPercentage: 67, maxPercentage: 69.99, gpaValue: 1.3, qualityPoints: 1.3 },
          { letter: 'D', symbol: '', minPercentage: 63, maxPercentage: 66.99, gpaValue: 1.0, qualityPoints: 1.0 },
          { letter: 'D', symbol: '-', minPercentage: 60, maxPercentage: 62.99, gpaValue: 0.7, qualityPoints: 0.7 },
          { letter: 'F', symbol: '', minPercentage: 0, maxPercentage: 59.99, gpaValue: 0.0, qualityPoints: 0.0 },
        ],
      },
      {
        name: 'Pass/Fail',
        description: 'Binary pass/fail grading',
        type: 'PASS_FAIL',
        isDefault: false,
        institutionWide: true,
        ranges: [
          { letter: 'P', symbol: '', minPercentage: 70, maxPercentage: 100, gpaValue: 0.0, qualityPoints: 0.0, description: 'Pass', passThreshold: true },
          { letter: 'F', symbol: '', minPercentage: 0, maxPercentage: 69.99, gpaValue: 0.0, qualityPoints: 0.0, description: 'Fail' },
        ],
      },
    ];

    const results = [];
    for (const scale of defaultScales) {
      const existing = await this.prisma.gradeScale.findFirst({
        where: { name: scale.name },
      });

      if (!existing) {
        const created = await this.createGradeScale(scale);
        
        // Create ranges
        for (const range of scale.ranges) {
          await this.createGradeRange(created.id, range);
        }
        
        results.push(created);
      }
    }

    return results;
  }
}