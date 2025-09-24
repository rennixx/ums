import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { GradeScaleService } from './grade-scale.service';
import { AssessmentCategoryService } from './assessment-category.service';

export interface GradeCalculationResult {
  finalGrade: number;
  letterGrade: string;
  gpaPoints: number;
  categoryGrades: CategoryGradeResult[];
  totalPoints: number;
  totalMaxPoints: number;
  weightedAverage: number;
  isPassingGrade: boolean;
  details: any;
}

export interface CategoryGradeResult {
  categoryId: string;
  categoryName: string;
  weight: number;
  grade: number;
  letterGrade: string;
  pointsEarned: number;
  pointsPossible: number;
  assessmentCount: number;
  droppedGrades: any[];
  includedGrades: any[];
}

export interface GPACalculationResult {
  gpa: number;
  totalCreditHours: number;
  totalQualityPoints: number;
  courseGrades: CourseGradeResult[];
  semesterGPA?: number;
  cumulativeGPA: number;
}

export interface CourseGradeResult {
  courseId: string;
  courseName: string;
  courseCode: string;
  creditHours: number;
  finalGrade: number;
  letterGrade: string;
  gpaPoints: number;
  qualityPoints: number;
  semester: string;
  isCompleted: boolean;
}

export interface GradeUpdateRequest {
  studentId: string;
  assessmentId: string;
  points: number;
  maxPoints?: number;
  comments?: string;
  gradedBy?: string;
  isExtraCredit?: boolean;
  isLate?: boolean;
  lateDays?: number;
}

@Injectable()
export class GradeCalculationService {
  constructor(
    private prisma: PrismaService,
    private gradeScaleService: GradeScaleService,
    private assessmentCategoryService: AssessmentCategoryService,
  ) {}

  // Calculate final grade for a student in a section
  async calculateFinalGrade(studentId: string, sectionId: string): Promise<GradeCalculationResult> {
    // Get all assessment categories for the section
    const categories = await this.assessmentCategoryService.getCategories(sectionId);
    
    if (categories.length === 0) {
      throw new Error('No assessment categories found for section');
    }

    // Calculate grades for each category
    const categoryResults: CategoryGradeResult[] = [];
    let totalWeightedPoints = 0;
    let totalWeight = 0;

    for (const category of categories) {
      const categoryGrade = await this.assessmentCategoryService.calculateCategoryGrade(
        category.id,
        studentId
      );

      const categoryResult: CategoryGradeResult = {
        categoryId: category.id,
        categoryName: category.name,
        weight: Number(category.weight),
        grade: categoryGrade.grade,
        letterGrade: categoryGrade.letterGrade,
        pointsEarned: categoryGrade.details.totalPoints,
        pointsPossible: categoryGrade.details.totalMaxPoints,
        assessmentCount: categoryGrade.details.assessmentCount,
        droppedGrades: categoryGrade.droppedGrades,
        includedGrades: categoryGrade.includedGrades,
      };

      categoryResults.push(categoryResult);

      // Add to weighted average calculation
      if (categoryResult.pointsPossible > 0) {
        totalWeightedPoints += (categoryResult.grade * categoryResult.weight);
        totalWeight += categoryResult.weight;
      }
    }

    // Calculate final weighted average
    const weightedAverage = totalWeight > 0 ? totalWeightedPoints / totalWeight : 0;
    
    // Get letter grade and GPA points
    const letterGrade = await this.gradeScaleService.getLetterGrade(weightedAverage);
    const gpaPoints = await this.gradeScaleService.getGpaPoints(weightedAverage);

    // Calculate totals
    const totalPoints = categoryResults.reduce((sum, cat) => sum + cat.pointsEarned, 0);
    const totalMaxPoints = categoryResults.reduce((sum, cat) => sum + cat.pointsPossible, 0);
    
    // Determine if passing (typically 60% or above, but could be configurable)
    const isPassingGrade = weightedAverage >= 60;

    return {
      finalGrade: weightedAverage,
      letterGrade,
      gpaPoints,
      categoryGrades: categoryResults,
      totalPoints,
      totalMaxPoints,
      weightedAverage,
      isPassingGrade,
      details: {
        totalWeight,
        categoriesUsed: categoryResults.length,
        calculationMethod: 'weighted_average',
        timestamp: new Date(),
      },
    };
  }

  // Calculate GPA for a student
  async calculateGPA(studentId: string, semesterId?: string): Promise<GPACalculationResult> {
    // Get all enrollments for the student
    const whereClause: any = {
      studentId,
      status: 'ENROLLED',
    };

    if (semesterId) {
      whereClause.section = {
        semesterId,
      };
    }

    const enrollments = await this.prisma.enrollment.findMany({
      where: whereClause,
      include: {
        section: {
          include: {
            course: true,
            semester: true,
          },
        },
        grades: {
          where: { isPublished: true },
        },
      },
    });

    const courseGrades: CourseGradeResult[] = [];
    let totalQualityPoints = 0;
    let totalCreditHours = 0;

    for (const enrollment of enrollments) {
      // Calculate final grade for this course
      const finalGradeResult = await this.calculateFinalGrade(studentId, enrollment.sectionId);
      
      const course = enrollment.section.course;
      const creditHours = course.creditHours;
      const qualityPoints = finalGradeResult.gpaPoints * creditHours;

      const courseGrade: CourseGradeResult = {
        courseId: course.id,
        courseName: course.name,
        courseCode: course.code,
        creditHours,
        finalGrade: finalGradeResult.finalGrade,
        letterGrade: finalGradeResult.letterGrade,
        gpaPoints: finalGradeResult.gpaPoints,
        qualityPoints,
        semester: enrollment.section.semester?.name || 'Unknown',
        isCompleted: finalGradeResult.isPassingGrade,
      };

      courseGrades.push(courseGrade);
      
      totalQualityPoints += qualityPoints;
      totalCreditHours += creditHours;
    }

    const gpa = totalCreditHours > 0 ? totalQualityPoints / totalCreditHours : 0;

    // Calculate semester GPA if semesterId is provided
    let semesterGPA: number | undefined;
    if (semesterId) {
      const semesterCourses = courseGrades.filter(course => course.semester === enrollments[0]?.section?.semester?.name);
      const semesterQualityPoints = semesterCourses.reduce((sum, course) => sum + course.qualityPoints, 0);
      const semesterCreditHours = semesterCourses.reduce((sum, course) => sum + course.creditHours, 0);
      semesterGPA = semesterCreditHours > 0 ? semesterQualityPoints / semesterCreditHours : 0;
    }

    return {
      gpa: Math.round(gpa * 100) / 100, // Round to 2 decimal places
      totalCreditHours,
      totalQualityPoints,
      courseGrades,
      semesterGPA: semesterGPA ? Math.round(semesterGPA * 100) / 100 : undefined,
      cumulativeGPA: Math.round(gpa * 100) / 100,
    };
  }

  // Update or create a grade for an assessment
  async updateGrade(updateRequest: GradeUpdateRequest): Promise<any> {
    const { studentId, assessmentId, points, maxPoints, comments, gradedBy, isExtraCredit, isLate, lateDays } = updateRequest;

    // Get assessment details
    const assessment = await this.prisma.assessment.findUnique({
      where: { id: assessmentId },
      include: {
        section: true,
        gradeScale: true,
      },
    });

    if (!assessment) {
      throw new Error('Assessment not found');
    }

    // Get student enrollment
    const enrollment = await this.prisma.enrollment.findFirst({
      where: {
        studentId,
        sectionId: assessment.sectionId,
      },
    });

    if (!enrollment) {
      throw new Error('Student not enrolled in this section');
    }

    // Calculate percentage and letter grade
    const actualMaxPoints = maxPoints || Number(assessment.totalPoints);
    const percentage = actualMaxPoints > 0 ? (points / actualMaxPoints) * 100 : 0;
    
    // Apply late penalty if applicable
    let finalPoints = points;
    let latePenalty = 0;
    
    if (isLate && lateDays && Number(assessment.latePenaltyPerDay) > 0) {
      latePenalty = Math.min(lateDays * Number(assessment.latePenaltyPerDay), 100);
      finalPoints = points * (1 - latePenalty / 100);
    }

    const finalPercentage = actualMaxPoints > 0 ? (finalPoints / actualMaxPoints) * 100 : 0;
    const letterGrade = await this.gradeScaleService.getLetterGrade(
      finalPercentage,
      assessment.gradeScaleId || undefined
    );

    // Check if grade already exists
    const existingGrade = await this.prisma.grade.findFirst({
      where: {
        studentId,
        assessmentId,
      },
    });

    if (existingGrade) {
      // Update existing grade
      return this.prisma.grade.update({
        where: { id: existingGrade.id },
        data: {
          points: finalPoints,
          maxPoints: actualMaxPoints,
          percentage: finalPercentage,
          letterGrade,
          comments,
          isExtraCredit: isExtraCredit ?? false,
          isLate: isLate ?? false,
          lateDays: lateDays ?? 0,
          latePenalty,
          originalPoints: points,
          gradedAt: new Date(),
          gradedBy: gradedBy || 'system',
        },
        include: {
          enrollment: true,
        },
      });
    } else {
      // Create new grade
      return this.prisma.grade.create({
        data: {
          studentId,
          enrollmentId: enrollment.id,
          assessmentId,
          type: 'ASSIGNMENT',
          name: assessment.title,
          points: finalPoints,
          maxPoints: actualMaxPoints,
          percentage: finalPercentage,
          letterGrade,
          comments,
          isExtraCredit: isExtraCredit ?? false,
          isLate: isLate ?? false,
          lateDays: lateDays ?? 0,
          latePenalty,
          originalPoints: points,
          gradedAt: new Date(),
          gradedBy: gradedBy || 'system',
        },
        include: {
          enrollment: true,
        },
      });
    }
  }

  // Bulk grade calculation for an entire section
  async calculateSectionGrades(sectionId: string): Promise<any[]> {
    // Get all students in the section
    const enrollments = await this.prisma.enrollment.findMany({
      where: {
        sectionId,
        status: 'ENROLLED',
      },
      include: {
        student: {
          include: {
            user: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    const results = [];
    
    for (const enrollment of enrollments) {
      try {
        const gradeResult = await this.calculateFinalGrade(enrollment.studentId, sectionId);
        const profile = enrollment.student.user?.profile;
        const studentName = profile ? `${profile.firstName} ${profile.lastName}` : 'Unknown Student';
        
        results.push({
          studentId: enrollment.studentId,
          studentName,
          gradeResult,
        });
      } catch (error) {
        const profile = enrollment.student.user?.profile;
        const studentName = profile ? `${profile.firstName} ${profile.lastName}` : 'Unknown Student';
        
        results.push({
          studentId: enrollment.studentId,
          studentName,
          error: error.message,
        });
      }
    }

    return results;
  }

  // Calculate what a student needs to achieve a target grade
  async calculateGradeProjection(studentId: string, sectionId: string, targetGrade: number): Promise<any> {
    const currentGrade = await this.calculateFinalGrade(studentId, sectionId);
    
    // Get remaining assessments
    const remainingAssessments = await this.prisma.assessment.findMany({
      where: {
        sectionId,
        isActive: true,
        OR: [
          { dueDate: { gt: new Date() } }, // Future due dates
          { dueDate: null }, // No due date set
        ],
      },
      include: {
        category: true,
        grades: {
          where: { studentId },
        },
      },
    });

    // Filter out assessments that already have grades
    const ungraded = remainingAssessments.filter(assessment => assessment.grades.length === 0);
    
    if (ungraded.length === 0) {
      return {
        message: 'No remaining assessments to improve grade',
        currentGrade: currentGrade.finalGrade,
        targetGrade,
        isAchievable: currentGrade.finalGrade >= targetGrade,
      };
    }

    // Calculate maximum possible grade with perfect scores on remaining assessments
    const totalRemainingWeight = ungraded.reduce((sum, assessment) => {
      return sum + (assessment.category ? Number(assessment.category.weight) : 0);
    }, 0);

    const maxPossibleGrade = currentGrade.weightedAverage + totalRemainingWeight;
    const isAchievable = maxPossibleGrade >= targetGrade;

    // Calculate required average on remaining assessments
    const pointsNeeded = targetGrade - currentGrade.weightedAverage;
    const requiredAverage = totalRemainingWeight > 0 ? (pointsNeeded / totalRemainingWeight) * 100 : 0;

    return {
      currentGrade: currentGrade.finalGrade,
      targetGrade,
      maxPossibleGrade,
      isAchievable,
      pointsNeeded,
      requiredAverage: Math.max(0, Math.min(100, requiredAverage)),
      remainingAssessments: ungraded.length,
      totalRemainingWeight,
      message: isAchievable 
        ? `Need to average ${Math.round(requiredAverage)}% on remaining assessments`
        : 'Target grade is not achievable with remaining assessments',
    };
  }

  // Store calculated grades in the database for auditing
  async storeGradeCalculation(studentId: string, sectionId: string, calculationResult: GradeCalculationResult): Promise<any> {
    return this.prisma.gradeCalculation.create({
      data: {
        studentId,
        sectionId,
        currentGrade: calculationResult.finalGrade,
        letterGrade: calculationResult.letterGrade,
        gpaPoints: calculationResult.gpaPoints,
        weightedAverage: calculationResult.weightedAverage,
        totalPoints: calculationResult.totalMaxPoints,
        earnedPoints: calculationResult.totalPoints,
        calculationType: 'FINAL',
        categoryBreakdown: calculationResult as any,
        lastCalculated: new Date(),
        calculationData: calculationResult as any,
      },
    });
  }
}