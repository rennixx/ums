import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { 
  EnrollmentStatus, 
  WaitlistStatus, 
  PriorityType,
  ValidationStatus,
  EnrollmentValidationType,
  PrerequisiteType,
  RestrictionType,
  EnrollmentAction,
  DeadlineType,
  RestrictionSeverity,
  ConflictType
} from '@prisma/client';

interface EnrollmentOptions {
  bypassValidation?: boolean;
  bypassReason?: string;
  allowWaitlist?: boolean;
  priorityType?: PriorityType;
  processedBy?: string;
}

export interface ValidationResult {
  isValid: boolean;
  issues: string[];
  warnings: string[];
  canEnroll: boolean;
  requiresWaitlist: boolean;
  validationId?: string;
}

interface PrerequisiteValidation {
  isValid: boolean;
  issues: string[];
  warnings: string[];
  missingPrerequisites: string[];
}

interface ScheduleConflictInfo {
  conflictingSectionId: string;
  conflictType: ConflictType;
  conflictDetails: string;
}

@Injectable()
export class EnrollmentValidationService {
  constructor(private prisma: PrismaService) {}

  /**
   * Comprehensive enrollment validation with real-time checks
   */
  async validateEnrollment(
    studentId: string, 
    sectionId: string, 
    options: EnrollmentOptions = {}
  ): Promise<ValidationResult> {
    const issues: string[] = [];
    const warnings: string[] = [];

    // Quick bypass for admin overrides
    if (options.bypassValidation) {
      const validationRecord = await this.recordValidation(
        studentId, 
        sectionId, 
        EnrollmentValidationType.CAPACITY_CHECK, // Use available enum value
        ValidationStatus.BYPASSED,
        { bypassed: true, reason: options.bypassReason },
        [],
        ['Validation bypassed by administrator'],
        options.processedBy
      );

      return {
        isValid: true,
        issues: [],
        warnings: ['Validation bypassed'],
        canEnroll: true,
        requiresWaitlist: false,
        validationId: validationRecord.id,
      };
    }

    // 1. Basic entity validation
    const entityValidation = await this.validateEntities(studentId, sectionId);
    if (!entityValidation.isValid) {
      issues.push(...entityValidation.issues);
      warnings.push(...entityValidation.warnings);
    }

    // If basic validation fails, return early
    if (issues.length > 0) {
      const validationRecord = await this.recordValidation(
        studentId, 
        sectionId, 
        EnrollmentValidationType.DUPLICATE_ENROLLMENT,
        ValidationStatus.FAILED,
        { entityValidation },
        issues,
        warnings
      );

      return {
        isValid: false,
        issues,
        warnings,
        canEnroll: false,
        requiresWaitlist: false,
        validationId: validationRecord.id,
      };
    }

    // 2. Check enrollment restrictions
    const restrictionValidation = await this.validateRestrictions(studentId, sectionId);
    if (!restrictionValidation.isValid) {
      issues.push(...restrictionValidation.issues);
      warnings.push(...restrictionValidation.warnings);
    }

    // 3. Check prerequisites
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: { course: true, semester: true },
    });

    const prerequisiteValidation = await this.validatePrerequisites(studentId, section!.course.id);
    if (!prerequisiteValidation.isValid) {
      issues.push(...prerequisiteValidation.issues);
      warnings.push(...prerequisiteValidation.warnings);
    }

    // 4. Check enrollment deadlines
    const deadlineValidation = await this.validateEnrollmentDeadlines(section!.semesterId);
    if (!deadlineValidation.isValid) {
      issues.push(...deadlineValidation.issues);
      warnings.push(...deadlineValidation.warnings);
    }

    // 5. Check schedule conflicts
    const scheduleValidation = await this.validateScheduleConflicts(studentId, sectionId);
    if (!scheduleValidation.isValid) {
      issues.push(...scheduleValidation.issues);
      warnings.push(...scheduleValidation.warnings);
    }

    // 6. Check capacity and waitlist requirements
    const capacityValidation = await this.validateCapacity(sectionId);
    const requiresWaitlist = !capacityValidation.hasCapacity;

    if (requiresWaitlist && !options.allowWaitlist) {
      issues.push('Section is at capacity and waitlist is not allowed');
    }

    // 7. Check academic standing
    const academicValidation = await this.validateAcademicStanding(studentId);
    if (!academicValidation.isValid) {
      issues.push(...academicValidation.issues);
      warnings.push(...academicValidation.warnings);
    }

    // 8. Check credit limits
    const creditValidation = await this.validateCreditLimits(studentId, section!.semesterId, section!.course.creditHours);
    if (!creditValidation.isValid) {
      issues.push(...creditValidation.issues);
      warnings.push(...creditValidation.warnings);
    }

    const isValid = issues.length === 0;
    const canEnroll = isValid && !requiresWaitlist;
    const status = isValid ? (requiresWaitlist ? ValidationStatus.WARNING : ValidationStatus.PASSED) : ValidationStatus.FAILED;

    // Record comprehensive validation results
    const validationRecord = await this.recordValidation(
      studentId, 
      sectionId, 
      EnrollmentValidationType.CAPACITY_CHECK,
      status,
      {
        entityValidation,
        restrictionValidation,
        prerequisiteValidation,
        deadlineValidation,
        scheduleValidation,
        capacityValidation,
        academicValidation,
        creditValidation,
      },
      issues,
      warnings
    );

    return {
      isValid,
      issues,
      warnings,
      canEnroll,
      requiresWaitlist,
      validationId: validationRecord.id,
    };
  }

  /**
   * Validate student and section entities
   */
  private async validateEntities(studentId: string, sectionId: string) {
    const issues: string[] = [];
    const warnings: string[] = [];

    // Check student
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: { user: true },
    });

    if (!student) {
      issues.push('Student not found');
    } else {
      if (!student.isActive) {
        issues.push('Student account is inactive');
      }
      if (student.status !== 'ACTIVE') {
        issues.push(`Student status is ${student.status}`);
      }
      if (!student.user.isActive) {
        issues.push('User account is inactive');
      }
    }

    // Check section
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: { 
        course: true, 
        semester: true,
        enrollments: { where: { status: EnrollmentStatus.ENROLLED } }
      },
    });

    if (!section) {
      issues.push('Section not found');
    } else {
      if (!section.isActive) {
        issues.push('Section is not active');
      }
      if (!section.course.isActive) {
        issues.push('Course is not active');
      }
      if (section.course.status !== 'ACTIVE') {
        issues.push(`Course status is ${section.course.status}`);
      }

      // Check if already enrolled
      const existingEnrollment = section.enrollments.find(e => e.studentId === studentId);
      if (existingEnrollment) {
        issues.push('Student is already enrolled in this section');
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
      warnings,
      student,
      section,
    };
  }

  /**
   * Validate enrollment restrictions
   */
  private async validateRestrictions(studentId: string, sectionId: string) {
    const issues: string[] = [];
    const warnings: string[] = [];

    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: { course: true },
    });

    const restrictions = await this.prisma.enrollmentRestriction.findMany({
      where: {
        OR: [
          { targetType: 'STUDENT', targetId: studentId },
          { targetType: 'COURSE', targetId: section!.course.id },
          { targetType: 'SECTION', targetId: sectionId },
          { targetType: 'PROGRAM', targetId: 'ANY' }, // Global restrictions
        ],
        isActive: true,
        AND: [
          {
            OR: [
              { startDate: null },
              { startDate: { lte: new Date() } },
            ],
          },
          {
            OR: [
              { endDate: null },
              { endDate: { gte: new Date() } },
            ],
          },
        ],
      },
    });

    for (const restriction of restrictions) {
      const message = `${restriction.type.toLowerCase().replace('_', ' ')}: ${restriction.reason}`;
      
      if (restriction.severity === RestrictionSeverity.BLOCKING) {
        issues.push(message);
      } else if (restriction.severity === RestrictionSeverity.WARNING) {
        warnings.push(message);
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
      warnings,
      restrictions,
    };
  }

  /**
   * Validate course prerequisites
   */
  private async validatePrerequisites(studentId: string, courseId: string): Promise<PrerequisiteValidation> {
    const issues: string[] = [];
    const warnings: string[] = [];
    const missingPrerequisites: string[] = [];

    // Get course prerequisites
    const prerequisites = await this.prisma.coursePrerequisite.findMany({
      where: { courseId, isActive: true },
      include: { prerequisite: true },
    });

    if (prerequisites.length === 0) {
      return { isValid: true, issues: [], warnings: [], missingPrerequisites: [] };
    }

    // Get student's completed courses with grades via enrollments and grades
    const completedCourses = await this.prisma.enrollment.findMany({
      where: { 
        studentId,
        status: EnrollmentStatus.ENROLLED,
      },
      include: {
        section: { include: { course: true } },
        grades: {
          where: { type: 'FINAL' },
          orderBy: { gradedAt: 'desc' },
          take: 1,
        },
      },
    });

    for (const prereq of prerequisites) {
      const completed = completedCourses.find(
        enrollment => 
          enrollment.section.course.id === prereq.prerequisiteId &&
          enrollment.grades.length > 0 &&
          this.isPassingGrade(enrollment.grades[0].letterGrade!, prereq.minimumGrade)
      );

      if (!completed) {
        const message = `${prereq.prerequisite.code} - ${prereq.prerequisite.name}`;
        missingPrerequisites.push(message);

        if (prereq.type === PrerequisiteType.REQUIRED) {
          issues.push(`Missing required prerequisite: ${message}`);
        } else if (prereq.type === PrerequisiteType.RECOMMENDED) {
          warnings.push(`Missing recommended prerequisite: ${message}`);
        }
      } else if (prereq.minimumGrade && completed.grades[0].letterGrade && !this.isPassingGrade(completed.grades[0].letterGrade, prereq.minimumGrade)) {
        const message = `Insufficient grade in ${prereq.prerequisite.code} (required: ${prereq.minimumGrade}, earned: ${completed.grades[0].letterGrade})`;
        issues.push(message);
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
      warnings,
      missingPrerequisites,
    };
  }

  /**
   * Validate enrollment deadlines
   */
  private async validateEnrollmentDeadlines(semesterId: string) {
    const issues: string[] = [];
    const warnings: string[] = [];
    const currentDate = new Date();

    const deadlines = await this.prisma.enrollmentDeadline.findMany({
      where: { semesterId, isActive: true },
      orderBy: { date: 'asc' },
    });

    const enrollmentOpen = deadlines.find(d => d.type === DeadlineType.ENROLLMENT_OPEN);
    const enrollmentClose = deadlines.find(d => d.type === DeadlineType.ENROLLMENT_CLOSE);
    const addDeadline = deadlines.find(d => d.type === DeadlineType.ADD_DEADLINE);
    const dropDeadline = deadlines.find(d => d.type === DeadlineType.DROP_DEADLINE);

    if (enrollmentOpen && currentDate < enrollmentOpen.date) {
      issues.push('Enrollment period has not yet opened');
    } else if (enrollmentClose && currentDate > enrollmentClose.date) {
      if (addDeadline && currentDate <= addDeadline.date) {
        warnings.push('Late enrollment period - additional fees may apply');
      } else {
        issues.push('Enrollment period has ended');
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
      warnings,
    };
  }

  /**
   * Validate schedule conflicts
   */
  private async validateScheduleConflicts(studentId: string, sectionId: string) {
    const issues: string[] = [];
    const warnings: string[] = [];

    // Get existing schedule conflicts
    const conflicts = await this.prisma.scheduleConflict.findMany({
      where: {
        studentId,
        OR: [
          { sectionId1: sectionId },
          { sectionId2: sectionId },
        ],
        isResolved: false,
      },
      include: {
        section1: { include: { course: true } },
        section2: { include: { course: true } },
      },
    });

    for (const conflict of conflicts) {
      const otherSection = conflict.sectionId1 === sectionId ? conflict.section2 : conflict.section1;
      const message = `Schedule conflict with ${otherSection.course.code} (${conflict.conflictType})`;
      
      if (conflict.conflictType === ConflictType.TIME_OVERLAP) {
        issues.push(message);
      } else {
        warnings.push(message);
      }
    }

    return {
      isValid: issues.length === 0,
      issues,
      warnings,
      conflicts,
    };
  }

  /**
   * Validate section capacity
   */
  private async validateCapacity(sectionId: string) {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        enrollments: { where: { status: EnrollmentStatus.ENROLLED } },
      },
    });

    const currentEnrollment = section!.enrollments.length;
    const hasCapacity = currentEnrollment < section!.capacity;
    const availableSpots = Math.max(0, section!.capacity - currentEnrollment);

    return {
      isValid: true, // Capacity issues are warnings, not errors
      hasCapacity,
      currentEnrollment,
      capacity: section!.capacity,
      availableSpots,
    };
  }

  /**
   * Validate academic standing
   */
  private async validateAcademicStanding(studentId: string) {
    const issues: string[] = [];
    const warnings: string[] = [];

    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });

    if (student!.academicStanding === 'PROBATION') {
      warnings.push('Student is on academic probation');
    } else if (student!.academicStanding === 'SUSPENSION') {
      issues.push('Student is on academic suspension');
    } else if (student!.academicStanding === 'DISMISSAL') {
      issues.push('Student has been dismissed');
    }

    return {
      isValid: issues.length === 0,
      issues,
      warnings,
    };
  }

  /**
   * Validate credit limits
   */
  private async validateCreditLimits(studentId: string, semesterId: string, courseCredits: number) {
    const issues: string[] = [];
    const warnings: string[] = [];

    // Get current semester enrollments
    const currentEnrollments = await this.prisma.enrollment.findMany({
      where: {
        studentId,
        status: EnrollmentStatus.ENROLLED,
        section: { semesterId },
      },
      include: {
        section: { include: { course: true } },
      },
    });

    const currentCredits = currentEnrollments.reduce(
      (total, enrollment) => total + enrollment.section.course.creditHours,
      0
    );

    const totalCreditsWithNewCourse = currentCredits + courseCredits;

    // Standard limits (these could be configurable)
    const standardLimit = 18;
    const warningLimit = 15;

    if (totalCreditsWithNewCourse > standardLimit) {
      issues.push(`Credit limit exceeded (${totalCreditsWithNewCourse}/${standardLimit})`);
    } else if (totalCreditsWithNewCourse > warningLimit) {
      warnings.push(`High credit load (${totalCreditsWithNewCourse} credits)`);
    }

    return {
      isValid: issues.length === 0,
      issues,
      warnings,
      currentCredits,
      newCourseCredits: courseCredits,
      totalCredits: totalCreditsWithNewCourse,
    };
  }

  /**
   * Record validation results in the database
   */
  private async recordValidation(
    studentId: string,
    sectionId: string,
    validationType: EnrollmentValidationType,
    status: ValidationStatus,
    result: any,
    issues: string[],
    warnings: string[],
    processedBy?: string
  ) {
    return this.prisma.enrollmentValidation.create({
      data: {
        studentId,
        sectionId,
        validationType,
        status,
        result,
        issues,
        warnings,
        bypassedBy: processedBy,
        bypassedAt: status === ValidationStatus.BYPASSED ? new Date() : null,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    });
  }

  /**
   * Check if grade meets minimum requirement
   */
  private isPassingGrade(grade: string, minimumGrade?: string): boolean {
    if (!minimumGrade) return grade !== 'F';
    
    const gradeValues: Record<string, number> = { 
      'A+': 4.3, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'D-': 0.7,
      'F': 0.0
    };
    
    const studentGrade = gradeValues[grade] || 0;
    const requiredGrade = gradeValues[minimumGrade] || 0;
    
    return studentGrade >= requiredGrade;
  }
}