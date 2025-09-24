import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { GradeCalculationService } from './grade-calculation.service';
import { GradeScaleService } from './grade-scale.service';
import { AssessmentCategoryService } from './assessment-category.service';

// Simplified DTOs for Grade Book Interface
export interface GradeBookEntry {
  studentId: string;
  studentName: string;
  studentEmail: string;
  enrollmentStatus: string;
  finalGrade: number;
  letterGrade: string;
  gpaPoints: number;
  lastUpdated: Date;
}

export interface GradeBookSummary {
  sectionId: string;
  courseName: string;
  totalStudents: number;
  averageGrade: number;
  lastUpdated: Date;
}

export interface BulkGradeUpdate {
  assessmentId: string;
  grades: {
    studentId: string;
    points: number;
    comments?: string;
  }[];
}

@Injectable()
export class GradebookService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gradeCalculationService: GradeCalculationService,
    private readonly gradeScaleService: GradeScaleService,
    private readonly assessmentCategoryService: AssessmentCategoryService,
  ) {}

  // Get basic grade book for a section
  async getGradeBook(sectionId: string, includeDropped: boolean = false): Promise<{
    summary: GradeBookSummary;
    entries: GradeBookEntry[];
  }> {
    // Get section details
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        course: true,
      },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    // Get all enrollments for this section
    const enrollments = await this.prisma.enrollment.findMany({
      where: { 
        sectionId,
        status: includeDropped ? undefined : 'ENROLLED',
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

    // Build grade book entries
    const entries: GradeBookEntry[] = [];

    for (const enrollment of enrollments) {
      // Calculate final grade for this student
      const finalGradeResult = await this.gradeCalculationService.calculateFinalGrade(
        enrollment.studentId,
        sectionId,
      );

      // Create grade book entry
      const entry: GradeBookEntry = {
        studentId: enrollment.studentId,
        studentName: enrollment.student.user.profile 
          ? `${enrollment.student.user.profile.firstName} ${enrollment.student.user.profile.lastName}`
          : enrollment.student.user.email,
        studentEmail: enrollment.student.user.email,
        enrollmentStatus: enrollment.status,
        finalGrade: finalGradeResult.finalGrade,
        letterGrade: finalGradeResult.letterGrade,
        gpaPoints: finalGradeResult.gpaPoints,
        lastUpdated: enrollment.updatedAt,
      };

      entries.push(entry);
    }

    // Calculate average grade
    const averageGrade = entries.length > 0 
      ? entries.reduce((sum, entry) => sum + entry.finalGrade, 0) / entries.length 
      : 0;

    // Build summary
    const summary: GradeBookSummary = {
      sectionId,
      courseName: `${section.course.code} - ${section.course.name}`,
      totalStudents: entries.length,
      averageGrade: Math.round(averageGrade * 100) / 100,
      lastUpdated: new Date(),
    };

    return { summary, entries };
  }

  // Simplified bulk update grades method
  async bulkUpdateGrades(
    sectionId: string,
    bulkUpdate: BulkGradeUpdate,
    userId: string,
    ipAddress?: string,
  ): Promise<void> {
    // For now, just validate that the section exists
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    // TODO: Implement actual grade updates once Grade model is properly configured
    // This is a placeholder that will be enhanced once the schema is stable
    console.log('Bulk update requested for section:', sectionId);
    console.log('Updates:', bulkUpdate.grades.length, 'grades');
  }

  // Export grade book data
  async exportGradeBook(sectionId: string, format: 'csv' | 'json' = 'csv'): Promise<any> {
    const gradeBook = await this.getGradeBook(sectionId);
    
    if (format === 'json') {
      return gradeBook;
    }

    // CSV export
    const headers = [
      'Student Name',
      'Student Email',
      'Status',
      'Final Grade',
      'Letter Grade',
      'GPA Points',
    ];

    const rows = gradeBook.entries.map(entry => [
      entry.studentName,
      entry.studentEmail,
      entry.enrollmentStatus,
      entry.finalGrade.toString(),
      entry.letterGrade,
      entry.gpaPoints.toString(),
    ]);

    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    return csvContent;
  }

  // Get grade statistics for a section
  async getGradeStatistics(sectionId: string): Promise<any> {
    const gradeBook = await this.getGradeBook(sectionId);
    
    const grades = gradeBook.entries.map(entry => entry.finalGrade);
    
    if (grades.length === 0) {
      return {
        average: 0,
        median: 0,
        standardDeviation: 0,
        min: 0,
        max: 0,
        count: 0,
      };
    }

    grades.sort((a, b) => a - b);
    
    const sum = grades.reduce((a, b) => a + b, 0);
    const average = sum / grades.length;
    
    const median = grades.length % 2 === 0
      ? (grades[grades.length / 2 - 1] + grades[grades.length / 2]) / 2
      : grades[Math.floor(grades.length / 2)];
    
    const variance = grades.reduce((acc, grade) => acc + Math.pow(grade - average, 2), 0) / grades.length;
    const standardDeviation = Math.sqrt(variance);
    
    return {
      average: Math.round(average * 100) / 100,
      median: Math.round(median * 100) / 100,
      standardDeviation: Math.round(standardDeviation * 100) / 100,
      min: grades[0],
      max: grades[grades.length - 1],
      count: grades.length,
    };
  }
}