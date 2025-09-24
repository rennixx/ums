import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';

export interface CreateAssessmentCategoryDto {
  name: string;
  description?: string;
  weight: number; // Percentage weight (0-100)
  dropLowest?: number; // Number of lowest scores to drop
  isExtraCredit?: boolean;
  sectionId: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface CreateAssessmentDto {
  title: string;
  description?: string;
  type: string; // ASSIGNMENT, QUIZ, EXAM, etc.
  totalPoints: number;
  dueDate?: Date;
  submissionDeadline?: Date;
  allowLateSubmission?: boolean;
  latePenaltyPerDay?: number;
  maxLateDays?: number;
  categoryId?: string;
  sectionId: string;
  gradeScaleId?: string;
  rubricId?: string;
  instructions?: string;
  isPublished?: boolean;
  isExtraCredit?: boolean;
  maxAttempts?: number;
  timeLimit?: number; // in minutes
  weight?: number; // Individual weight within category
  plagiarismCheckEnabled?: boolean;
  anonymousGrading?: boolean;
}

export interface UpdateAssessmentDto {
  title?: string;
  description?: string;
  totalPoints?: number;
  dueDate?: Date;
  submissionDeadline?: Date;
  allowLateSubmission?: boolean;
  latePenaltyPerDay?: number;
  maxLateDays?: number;
  instructions?: string;
  isPublished?: boolean;
  isExtraCredit?: boolean;
  maxAttempts?: number;
  timeLimit?: number;
  weight?: number;
  plagiarismCheckEnabled?: boolean;
  anonymousGrading?: boolean;
}

export interface UpdateAssessmentCategoryDto {
  name?: string;
  description?: string;
  weight?: number;
  dropLowest?: number;
  isExtraCredit?: boolean;
  isActive?: boolean;
  displayOrder?: number;
}

@Injectable()
export class AssessmentCategoryService {
  constructor(private prisma: PrismaService) {}

  async createCategory(createDto: CreateAssessmentCategoryDto) {
    return this.prisma.assessmentCategory.create({
      data: {
        name: createDto.name,
        description: createDto.description,
        weight: createDto.weight,
        dropLowest: createDto.dropLowest ?? 0,
        isExtraCredit: createDto.isExtraCredit ?? false,
        isActive: createDto.isActive ?? true,
        displayOrder: createDto.displayOrder ?? 0,
        section: {
          connect: { id: createDto.sectionId }
        },
      },
      include: {
        assessments: true,
        section: true,
      },
    });
  }

  async getCategories(sectionId?: string, courseId?: string) {
    return this.prisma.assessmentCategory.findMany({
      where: {
        isActive: true,
        ...(sectionId && { sectionId }),
      },
      include: {
        assessments: {
          where: { isActive: true },
          orderBy: { dueDate: 'asc' },
        },
        section: true,
      },
      orderBy: { weight: 'desc' },
    });
  }

  async getCategory(id: string) {
    return this.prisma.assessmentCategory.findUnique({
      where: { id },
      include: {
        assessments: {
          include: {
            grades: true,
            submissions: true,
            rubric: true,
          },
        },
        section: true,
      },
    });
  }

  async updateCategory(id: string, updateDto: UpdateAssessmentCategoryDto) {
    return this.prisma.assessmentCategory.update({
      where: { id },
      data: updateDto,
      include: {
        assessments: true,
        section: true,
      },
    });
  }

  async deleteCategory(id: string) {
    return this.prisma.assessmentCategory.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // Assessment management within categories
  async createAssessment(createDto: CreateAssessmentDto) {
    return this.prisma.assessment.create({
      data: {
        title: createDto.title,
        description: createDto.description,
        type: createDto.type as any,
        totalPoints: createDto.totalPoints,
        dueDate: createDto.dueDate,
        submissionDeadline: createDto.submissionDeadline,
        allowLateSubmission: createDto.allowLateSubmission ?? false,
        latePenaltyPerDay: createDto.latePenaltyPerDay,
        maxLateDays: createDto.maxLateDays,
        instructions: createDto.instructions,
        isPublished: createDto.isPublished ?? false,
        isExtraCredit: createDto.isExtraCredit ?? false,
        maxAttempts: createDto.maxAttempts ?? 1,
        timeLimit: createDto.timeLimit,
        weight: createDto.weight ?? 1.0,
        plagiarismCheckEnabled: createDto.plagiarismCheckEnabled ?? false,
        anonymousGrading: createDto.anonymousGrading ?? false,
        isActive: true,
        createdBy: 'system', // TODO: Get from auth context
        category: createDto.categoryId ? {
          connect: { id: createDto.categoryId }
        } : undefined,
        section: {
          connect: { id: createDto.sectionId }
        },
        gradeScale: createDto.gradeScaleId ? {
          connect: { id: createDto.gradeScaleId }
        } : undefined,
        rubric: createDto.rubricId ? {
          connect: { id: createDto.rubricId }
        } : undefined,
      },
      include: {
        category: true,
        section: true,
        rubric: true,
        grades: true,
        submissions: true,
      },
    });
  }

  async getAssessments(sectionId?: string, categoryId?: string) {
    return this.prisma.assessment.findMany({
      where: {
        isActive: true,
        ...(sectionId && { sectionId }),
        ...(categoryId && { categoryId }),
      },
      include: {
        category: true,
        section: true,
        rubric: true,
        grades: {
          include: {
            student: true,
          },
        },
        submissions: {
          include: {
            student: true,
          },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  async getAssessment(id: string) {
    return this.prisma.assessment.findUnique({
      where: { id },
      include: {
        category: true,
        section: true,
        rubric: {
          include: {
            criteria: {
              include: {
                levels: true,
              },
            },
          },
        },
        grades: {
          include: {
            student: true,
            enrollment: true,
          },
        },
        submissions: {
          include: {
            student: true,
            files: true,
          },
        },
      },
    });
  }

  async updateAssessment(id: string, updateDto: UpdateAssessmentDto) {
    return this.prisma.assessment.update({
      where: { id },
      data: updateDto,
      include: {
        category: true,
        section: true,
        rubric: true,
        grades: true,
        submissions: true,
      },
    });
  }

  async deleteAssessment(id: string) {
    return this.prisma.assessment.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // Category weight calculations and validation
  async validateCategoryWeights(sectionId: string): Promise<{ isValid: boolean; totalWeight: number; categories: any[] }> {
    const categories = await this.prisma.assessmentCategory.findMany({
      where: {
        sectionId,
        isActive: true,
      },
    });

    const totalWeight = categories.reduce((sum, cat) => sum + Number(cat.weight), 0);
    const isValid = Math.abs(totalWeight - 100) < 0.01; // Allow for small floating point errors

    return {
      isValid,
      totalWeight,
      categories: categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        weight: Number(cat.weight),
      })),
    };
  }

  async rebalanceCategoryWeights(sectionId: string) {
    const categories = await this.prisma.assessmentCategory.findMany({
      where: {
        sectionId,
        isActive: true,
      },
    });

    if (categories.length === 0) return [];

    const equalWeight = 100 / categories.length;

    const updatedCategories = [];
    for (const category of categories) {
      const updated = await this.prisma.assessmentCategory.update({
        where: { id: category.id },
        data: { weight: equalWeight },
      });
      updatedCategories.push(updated);
    }

    return updatedCategories;
  }

  // Grade calculation utilities for categories
  async calculateCategoryGrade(categoryId: string, studentId: string): Promise<{
    grade: number;
    letterGrade: string;
    droppedGrades: any[];
    includedGrades: any[];
    details: any;
  }> {
    const category = await this.prisma.assessmentCategory.findUnique({
      where: { id: categoryId },
      include: {
        assessments: {
          where: { isActive: true },
          include: {
            grades: {
              where: { studentId },
            },
          },
        },
      },
    });

    if (!category) {
      throw new Error('Category not found');
    }

    // Get all grades for this student in this category
    const allGrades = category.assessments
      .map(assessment => assessment.grades[0]) // Should be only one grade per student per assessment
      .filter(grade => grade != null)
      .map(grade => ({
        ...grade,
        percentage: (Number(grade.points) / Number(grade.maxPoints)) * 100,
      }));

    // Sort by percentage to drop lowest if needed
    const sortedGrades = [...allGrades].sort((a, b) => a.percentage - b.percentage);
    
    const dropCount = Math.min(category.dropLowest, sortedGrades.length - 1); // Don't drop all grades
    const droppedGrades = sortedGrades.slice(0, dropCount);
    const includedGrades = sortedGrades.slice(dropCount);

    // Calculate average of included grades
    const totalPoints = includedGrades.reduce((sum, grade) => sum + Number(grade.points), 0);
    const totalMaxPoints = includedGrades.reduce((sum, grade) => sum + Number(grade.maxPoints), 0);
    
    const finalPercentage = totalMaxPoints > 0 ? (totalPoints / totalMaxPoints) * 100 : 0;

    // Get letter grade (this would use the grade scale service)
    const letterGrade = this.getLetterGradeFromPercentage(finalPercentage);

    return {
      grade: finalPercentage,
      letterGrade,
      droppedGrades,
      includedGrades,
      details: {
        totalPoints,
        totalMaxPoints,
        assessmentCount: category.assessments.length,
        gradedCount: allGrades.length,
        droppedCount: dropCount,
      },
    };
  }

  private getLetterGradeFromPercentage(percentage: number): string {
    // This is a simplified version - in practice, this would use the GradeScaleService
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

  // Create default assessment categories for a course/section
  async createDefaultCategories(sectionId: string) {
    const defaultCategories = [
      {
        name: 'Assignments',
        description: 'Regular homework and practice assignments',
        weight: 40,
        dropLowest: 1,
        isExtraCredit: true,
        sectionId,
      },
      {
        name: 'Quizzes',
        description: 'Short assessments and pop quizzes',
        weight: 20,
        dropLowest: 2,
        isExtraCredit: false,
        sectionId,
      },
      {
        name: 'Exams',
        description: 'Midterm and final examinations',
        weight: 35,
        dropLowest: 0,
        isExtraCredit: false,
        sectionId,
      },
      {
        name: 'Participation',
        description: 'Class participation and attendance',
        weight: 5,
        dropLowest: 0,
        isExtraCredit: true,
        sectionId,
      },
    ];

    const createdCategories = [];
    for (const categoryData of defaultCategories) {
      const category = await this.createCategory(categoryData);
      createdCategories.push(category);
    }

    return createdCategories;
  }
}