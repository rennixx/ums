import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { EnrollmentValidationService } from './enrollment-validation.service';
import { ScheduleConflictService } from './schedule-conflict.service';

export interface FinancialHold {
  id: string;
  type: 'TUITION' | 'LIBRARY' | 'PARKING' | 'OTHER';
  amount: number;
  description: string;
  blocksEnrollment: boolean;
  createdAt: Date;
}

export interface AcademicStanding {
  gpa: number;
  status: 'GOOD' | 'PROBATION' | 'SUSPENSION' | 'DISMISSAL';
  creditHours: number;
  satisfactoryProgress: boolean;
  canEnroll: boolean;
  restrictions: string[];
}

export interface EnrollmentLimits {
  maxCredits: number;
  currentCredits: number;
  availableCredits: number;
  overloadApproval: boolean;
  specialPermissions: string[];
}

export interface ComprehensiveValidationResult {
  isEligible: boolean;
  financialStatus: {
    hasHolds: boolean;
    holds: FinancialHold[];
    totalOwed: number;
  };
  academicStatus: AcademicStanding;
  enrollmentLimits: EnrollmentLimits;
  scheduleConflicts: any;
  prerequisites: any;
  timeConstraints: {
    isWithinRegistrationPeriod: boolean;
    registrationStart: Date | null;
    registrationEnd: Date | null;
    earlyRegistrationEligible: boolean;
  };
  warnings: string[];
  blockingIssues: string[];
  recommendations: string[];
}

@Injectable()
export class EnhancedValidationService {
  constructor(
    private prisma: PrismaService,
    private validationService: EnrollmentValidationService,
    private conflictService: ScheduleConflictService,
  ) {}

  /**
   * Comprehensive enrollment validation including financial, academic, and administrative checks
   */
  async validateComprehensiveEnrollment(
    studentId: string,
    sectionId: string,
    options: {
      checkFinancialHolds?: boolean;
      checkAcademicStanding?: boolean;
      checkCreditLimits?: boolean;
      checkRegistrationPeriod?: boolean;
      allowOverrides?: boolean;
    } = {}
  ): Promise<ComprehensiveValidationResult> {
    const warnings: string[] = [];
    const blockingIssues: string[] = [];
    const recommendations: string[] = [];

    // Get basic validation from existing service
    const basicValidation = await this.validationService.validateEnrollment(studentId, sectionId);
    
    // Get schedule conflicts
    const scheduleConflicts = await this.conflictService.detectEnrollmentConflicts(studentId, sectionId);

    // Check financial holds
    const financialStatus = options.checkFinancialHolds !== false 
      ? await this.checkFinancialHolds(studentId)
      : { hasHolds: false, holds: [], totalOwed: 0 };

    // Check academic standing
    const academicStatus = options.checkAcademicStanding !== false
      ? await this.checkAcademicStanding(studentId)
      : this.getDefaultAcademicStanding();

    // Check enrollment limits
    const enrollmentLimits = options.checkCreditLimits !== false
      ? await this.checkEnrollmentLimits(studentId, sectionId)
      : this.getDefaultEnrollmentLimits();

    // Check registration period
    const timeConstraints = options.checkRegistrationPeriod !== false
      ? await this.checkRegistrationPeriod(studentId, sectionId)
      : this.getDefaultTimeConstraints();

    // Analyze results and generate warnings/blocks
    if (financialStatus.hasHolds && financialStatus.holds.some(h => h.blocksEnrollment)) {
      blockingIssues.push('Student has financial holds that block enrollment');
    }

    if (!academicStatus.canEnroll) {
      blockingIssues.push(`Academic standing prevents enrollment: ${academicStatus.status}`);
    }

    if (enrollmentLimits.currentCredits + await this.getSectionCredits(sectionId) > enrollmentLimits.maxCredits) {
      if (!enrollmentLimits.overloadApproval) {
        blockingIssues.push('Credit limit exceeded and no overload approval');
      } else {
        warnings.push('Enrollment exceeds normal credit limit but has overload approval');
      }
    }

    if (!timeConstraints.isWithinRegistrationPeriod) {
      blockingIssues.push('Registration is not currently open');
    }

    if (scheduleConflicts.isEnrollmentBlocked) {
      blockingIssues.push('Schedule conflicts prevent enrollment');
    }

    // Add basic validation issues
    if (!basicValidation.isValid) {
      basicValidation.issues.forEach((issue: string) => {
        // Basic validation returns string issues, treat all as blocking for safety
        blockingIssues.push(issue);
      });
    }

    // Generate recommendations
    if (financialStatus.totalOwed > 0) {
      recommendations.push('Resolve outstanding financial obligations before enrollment');
    }

    if (scheduleConflicts.warningCount > 0) {
      recommendations.push('Review schedule conflicts and consider alternative sections');
    }

    if (academicStatus.gpa < 2.0) {
      recommendations.push('Meet with academic advisor to discuss course load');
    }

    const isEligible = blockingIssues.length === 0;

    return {
      isEligible,
      financialStatus,
      academicStatus,
      enrollmentLimits,
      scheduleConflicts,
      prerequisites: basicValidation,
      timeConstraints,
      warnings,
      blockingIssues,
      recommendations
    };
  }

  /**
   * Check student's financial holds
   */
  private async checkFinancialHolds(studentId: string): Promise<{
    hasHolds: boolean;
    holds: FinancialHold[];
    totalOwed: number;
  }> {
    // This would integrate with financial system
    // For now, return mock data
    return {
      hasHolds: false,
      holds: [],
      totalOwed: 0
    };
  }

  /**
   * Check student's academic standing
   */
  private async checkAcademicStanding(studentId: string): Promise<AcademicStanding> {
    try {
      // Get student's GPA and academic progress
      const student = await this.prisma.student.findUnique({
        where: { id: studentId },
        include: {
          user: true,
          enrollments: {
            include: {
              grades: true,
              section: {
                include: { course: true }
              }
            }
          }
        }
      });

      if (!student) {
        throw new Error('Student not found');
      }

      // Calculate GPA from grades
      const { gpa, totalCredits } = this.calculateGPA(student.enrollments);

      // Determine academic standing
      let status: 'GOOD' | 'PROBATION' | 'SUSPENSION' | 'DISMISSAL' = 'GOOD';
      let canEnroll = true;
      const restrictions: string[] = [];

      if (gpa < 1.0) {
        status = 'DISMISSAL';
        canEnroll = false;
        restrictions.push('Academic dismissal - cannot enroll');
      } else if (gpa < 1.5) {
        status = 'SUSPENSION';
        canEnroll = false;
        restrictions.push('Academic suspension - must appeal to enroll');
      } else if (gpa < 2.0) {
        status = 'PROBATION';
        restrictions.push('Limited to 12 credit hours while on probation');
      }

      return {
        gpa,
        status,
        creditHours: totalCredits,
        satisfactoryProgress: gpa >= 2.0,
        canEnroll,
        restrictions
      };
    } catch (error) {
      console.error('Error checking academic standing:', error);
      return this.getDefaultAcademicStanding();
    }
  }

  /**
   * Check enrollment credit limits
   */
  private async checkEnrollmentLimits(studentId: string, sectionId: string): Promise<EnrollmentLimits> {
    try {
      const section = await this.prisma.section.findUnique({
        where: { id: sectionId },
        include: { course: true, semester: true }
      });

      if (!section) {
        throw new Error('Section not found');
      }

      // Get current semester enrollments
      const currentEnrollments = await this.prisma.enrollment.findMany({
        where: {
          studentId,
          status: 'ENROLLED',
          section: {
            semesterId: section.semesterId
          }
        },
        include: {
          section: {
            include: { course: true }
          }
        }
      });

      const currentCredits = currentEnrollments.reduce((total, enrollment) => {
        return total + (enrollment.section.course.creditHours || 0);
      }, 0);

      // Check for overload approval (mock implementation)
      const overloadApproval = currentCredits > 18; // Would check actual approval records

      return {
        maxCredits: 18, // Standard limit, could be configurable per student
        currentCredits,
        availableCredits: Math.max(0, 18 - currentCredits),
        overloadApproval,
        specialPermissions: [] // Would include any special enrollment permissions
      };
    } catch (error) {
      console.error('Error checking enrollment limits:', error);
      return this.getDefaultEnrollmentLimits();
    }
  }

  /**
   * Check registration period constraints
   */
  private async checkRegistrationPeriod(studentId: string, sectionId: string): Promise<{
    isWithinRegistrationPeriod: boolean;
    registrationStart: Date | null;
    registrationEnd: Date | null;
    earlyRegistrationEligible: boolean;
  }> {
    try {
      const section = await this.prisma.section.findUnique({
        where: { id: sectionId },
        include: { semester: true }
      });

      if (!section) {
        throw new Error('Section not found');
      }

      // Get enrollment deadlines for the semester
      const openDeadline = await this.prisma.enrollmentDeadline.findFirst({
        where: {
          semesterId: section.semesterId,
          type: 'ENROLLMENT_OPEN',
          isActive: true
        }
      });

      const closeDeadline = await this.prisma.enrollmentDeadline.findFirst({
        where: {
          semesterId: section.semesterId,
          type: 'ENROLLMENT_CLOSE',
          isActive: true
        }
      });

      const now = new Date();
      let isWithinRegistrationPeriod = false;
      let registrationStart: Date | null = null;
      let registrationEnd: Date | null = null;

      if (openDeadline && closeDeadline) {
        registrationStart = openDeadline.date;
        registrationEnd = closeDeadline.date;
        isWithinRegistrationPeriod = now >= openDeadline.date && now <= closeDeadline.date;
      } else if (openDeadline) {
        // Only open deadline exists
        registrationStart = openDeadline.date;
        isWithinRegistrationPeriod = now >= openDeadline.date;
      }

      // Check early registration eligibility (mock implementation)
      const earlyRegistrationEligible = await this.checkEarlyRegistrationEligibility(studentId);

      return {
        isWithinRegistrationPeriod,
        registrationStart,
        registrationEnd,
        earlyRegistrationEligible
      };
    } catch (error) {
      console.error('Error checking registration period:', error);
      return this.getDefaultTimeConstraints();
    }
  }

  /**
   * Calculate GPA from student enrollments
   */
  private calculateGPA(enrollments: any[]): { gpa: number; totalCredits: number } {
    let totalGradePoints = 0;
    let totalCredits = 0;

    for (const enrollment of enrollments) {
      if (enrollment.grades && enrollment.grades.length > 0) {
        const finalGrade = enrollment.grades.find((g: any) => g.type === 'FINAL') || enrollment.grades[0];
        if (finalGrade && finalGrade.letterGrade) {
          const gradePoints = this.letterGradeToPoints(finalGrade.letterGrade);
          const credits = enrollment.section.course.creditHours || 0;
          
          totalGradePoints += gradePoints * credits;
          totalCredits += credits;
        }
      }
    }

    const gpa = totalCredits > 0 ? totalGradePoints / totalCredits : 0;
    return { gpa: Math.round(gpa * 100) / 100, totalCredits };
  }

  /**
   * Convert letter grade to grade points
   */
  private letterGradeToPoints(letterGrade: string): number {
    const gradeMap: { [key: string]: number } = {
      'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'D-': 0.7,
      'F': 0.0
    };
    return gradeMap[letterGrade] || 0.0;
  }

  /**
   * Get section credit hours
   */
  private async getSectionCredits(sectionId: string): Promise<number> {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: { course: true }
    });
    return section?.course.creditHours || 0;
  }

  /**
   * Check early registration eligibility
   */
  private async checkEarlyRegistrationEligibility(studentId: string): Promise<boolean> {
    // Mock implementation - would check for honors, senior status, etc.
    return false;
  }

  // Default fallback methods
  private getDefaultAcademicStanding(): AcademicStanding {
    return {
      gpa: 3.0,
      status: 'GOOD',
      creditHours: 0,
      satisfactoryProgress: true,
      canEnroll: true,
      restrictions: []
    };
  }

  private getDefaultEnrollmentLimits(): EnrollmentLimits {
    return {
      maxCredits: 18,
      currentCredits: 0,
      availableCredits: 18,
      overloadApproval: false,
      specialPermissions: []
    };
  }

  private getDefaultTimeConstraints() {
    return {
      isWithinRegistrationPeriod: true,
      registrationStart: null,
      registrationEnd: null,
      earlyRegistrationEligible: false
    };
  }

  /**
   * Get comprehensive validation summary for multiple sections
   */
  async validateMultipleSections(
    studentId: string,
    sectionIds: string[]
  ): Promise<Map<string, ComprehensiveValidationResult>> {
    const results = new Map<string, ComprehensiveValidationResult>();

    for (const sectionId of sectionIds) {
      try {
        const validation = await this.validateComprehensiveEnrollment(studentId, sectionId);
        results.set(sectionId, validation);
      } catch (error) {
        console.error(`Error validating section ${sectionId}:`, error);
        // Add error result
        results.set(sectionId, {
          isEligible: false,
          financialStatus: { hasHolds: false, holds: [], totalOwed: 0 },
          academicStatus: this.getDefaultAcademicStanding(),
          enrollmentLimits: this.getDefaultEnrollmentLimits(),
          scheduleConflicts: null,
          prerequisites: null,
          timeConstraints: this.getDefaultTimeConstraints(),
          warnings: [],
          blockingIssues: ['Error during validation'],
          recommendations: ['Contact registrar for assistance']
        });
      }
    }

    return results;
  }
}