import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { 
  ConflictType, 
  ConflictSeverity,
  DayOfWeek 
} from '@prisma/client';

export interface TimeSlot {
  startTime: string; // HH:MM format
  endTime: string;   // HH:MM format
  dayOfWeek: DayOfWeek;
}

export interface ScheduleData {
  timeSlots?: TimeSlot[];
  meetingPattern?: string;
  startDate?: string;
  endDate?: string;
}

export interface ConflictResult {
  hasConflict: boolean;
  conflictType: ConflictType;
  severity: ConflictSeverity;
  conflictingSection?: any;
  overlapMinutes?: number;
  description: string;
  canResolve: boolean;
  resolutionSuggestions?: string[];
}

export interface ConflictAnalysis {
  conflicts: ConflictResult[];
  totalConflicts: number;
  blockingCount: number;
  warningCount: number;
  informationalCount: number;
  isEnrollmentBlocked: boolean;
  warningMessage?: string;
}

@Injectable()
export class ScheduleConflictService {
  constructor(private prisma: PrismaService) {}

  /**
   * Comprehensive conflict detection for enrollment
   */
  async detectEnrollmentConflicts(
    studentId: string,
    sectionId: string,
    options: {
      includeWaitlist?: boolean;
      includeDropped?: boolean;
      checkRoomConflicts?: boolean;
      validateCapacity?: boolean;
    } = {}
  ): Promise<ConflictAnalysis> {
    const conflicts: ConflictResult[] = [];

    // Get target section details
    const targetSection = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        course: true,
        semester: true,
        enrollments: {
          where: { status: 'ENROLLED' },
          include: { student: true }
        }
      }
    });

    if (!targetSection) {
      throw new Error('Section not found');
    }

    // Get student's current enrollments
    const currentEnrollments = await this.prisma.enrollment.findMany({
      where: {
        studentId,
        status: 'ENROLLED',
        section: {
          semesterId: targetSection.semesterId
        }
      },
      include: {
        section: {
          include: {
            course: true
          }
        }
      }
    });

    // Check schedule conflicts
    for (const enrollment of currentEnrollments) {
      const scheduleConflict = await this.checkScheduleConflict(
        enrollment.section,
        targetSection
      );
      if (scheduleConflict.hasConflict) {
        conflicts.push(scheduleConflict);
      }
    }

    // Check capacity conflicts
    if (options.validateCapacity) {
      const capacityConflict = await this.checkCapacityConflict(targetSection);
      if (capacityConflict.hasConflict) {
        conflicts.push(capacityConflict);
      }
    }

    // Check academic conflicts
    const academicConflicts = await this.checkAcademicConflicts(
      studentId,
      targetSection
    );
    conflicts.push(...academicConflicts);

    // Analyze conflict severity
    return this.analyzeConflicts(conflicts);
  }

  /**
   * Check time schedule conflicts between two sections
   */
  private async checkScheduleConflict(
    existingSection: any,
    targetSection: any
  ): Promise<ConflictResult> {
    // Parse schedule JSON to extract time slots
    const existingSlots = this.parseScheduleData(existingSection.schedule);
    const targetSlots = this.parseScheduleData(targetSection.schedule);

    for (const existingSlot of existingSlots) {
      for (const targetSlot of targetSlots) {
        if (existingSlot.dayOfWeek === targetSlot.dayOfWeek) {
          const overlap = this.calculateTimeOverlap(existingSlot, targetSlot);

          if (overlap > 0) {
            return {
              hasConflict: true,
              conflictType: ConflictType.TIME_OVERLAP,
              severity: this.determineSeverity(overlap),
              conflictingSection: existingSection,
              overlapMinutes: overlap,
              description: `Schedule conflict: ${existingSection.course.code} overlaps with ${targetSection.course.code} by ${overlap} minutes on ${targetSlot.dayOfWeek}`,
              canResolve: overlap <= 15, // Can resolve if overlap is 15 minutes or less
              resolutionSuggestions: this.generateScheduleResolutions(overlap, existingSection, targetSection)
            };
          }
        }
      }
    }

    return {
      hasConflict: false,
      conflictType: ConflictType.TIME_OVERLAP,
      severity: ConflictSeverity.INFORMATIONAL,
      description: 'No schedule conflicts detected',
      canResolve: true
    };
  }

  /**
   * Check capacity conflicts
   */
  private async checkCapacityConflict(section: any): Promise<ConflictResult> {
    const currentEnrollments = section.enrollments?.length || 0;
    const capacity = section.capacity || 0;

    if (currentEnrollments >= capacity) {
      return {
        hasConflict: true,
        conflictType: ConflictType.CREDIT_LIMIT_EXCEEDED, // Using closest available type
        severity: ConflictSeverity.WARNING,
        description: `Section is at full capacity (${currentEnrollments}/${capacity})`,
        canResolve: true,
        resolutionSuggestions: [
          'Join waitlist',
          'Look for alternative sections',
          'Contact instructor about capacity increase'
        ]
      };
    }

    // Warning if near capacity
    if (currentEnrollments >= capacity * 0.9) {
      return {
        hasConflict: true,
        conflictType: ConflictType.CREDIT_LIMIT_EXCEEDED,
        severity: ConflictSeverity.INFORMATIONAL,
        description: `Section is nearly full (${currentEnrollments}/${capacity})`,
        canResolve: true,
        resolutionSuggestions: [
          'Enroll quickly as section is filling up',
          'Have backup sections ready'
        ]
      };
    }

    return {
      hasConflict: false,
      conflictType: ConflictType.CREDIT_LIMIT_EXCEEDED,
      severity: ConflictSeverity.INFORMATIONAL,
      description: `Section has available capacity (${currentEnrollments}/${capacity})`,
      canResolve: true
    };
  }

  /**
   * Check academic conflicts (prerequisites, restrictions, etc.)
   */
  private async checkAcademicConflicts(
    studentId: string,
    section: any
  ): Promise<ConflictResult[]> {
    const conflicts: ConflictResult[] = [];

    // Check credit hour limits
    const currentCredits = await this.calculateCurrentCredits(studentId, section.semesterId);
    const sectionCredits = section.course.creditHours || 0;
    const maxCredits = 18; // Could be configurable

    if (currentCredits + sectionCredits > maxCredits) {
      conflicts.push({
        hasConflict: true,
        conflictType: ConflictType.CREDIT_LIMIT_EXCEEDED,
        severity: ConflictSeverity.BLOCKING,
        description: `Exceeds credit limit: ${currentCredits + sectionCredits}/${maxCredits} credits`,
        canResolve: false,
        resolutionSuggestions: [
          'Drop another course',
          'Request credit overload approval',
          'Defer course to next semester'
        ]
      });
    }

    // Check for duplicate course enrollment
    const duplicateEnrollment = await this.prisma.enrollment.findFirst({
      where: {
        studentId,
        status: 'ENROLLED',
        section: {
          courseId: section.courseId,
          semesterId: section.semesterId
        }
      },
      include: {
        section: {
          include: { course: true }
        }
      }
    });

    if (duplicateEnrollment) {
      conflicts.push({
        hasConflict: true,
        conflictType: ConflictType.SAME_COURSE,
        severity: ConflictSeverity.BLOCKING,
        conflictingSection: duplicateEnrollment.section,
        description: `Already enrolled in ${section.course.code} (Section ${duplicateEnrollment.section.sectionCode})`,
        canResolve: false,
        resolutionSuggestions: [
          'Drop existing section first',
          'Choose different course'
        ]
      });
    }

    return conflicts;
  }

  /**
   * Parse schedule JSON data to extract time slots
   */
  private parseScheduleData(scheduleJson: any): TimeSlot[] {
    if (!scheduleJson) return [];

    try {
      const schedule = typeof scheduleJson === 'string' ? JSON.parse(scheduleJson) : scheduleJson;
      
      if (schedule.timeSlots && Array.isArray(schedule.timeSlots)) {
        return schedule.timeSlots.map((slot: any) => ({
          startTime: slot.startTime || '00:00',
          endTime: slot.endTime || '00:00',
          dayOfWeek: slot.dayOfWeek || DayOfWeek.MONDAY
        }));
      }

      // Handle legacy format
      if (schedule.days && schedule.startTime && schedule.endTime) {
        const days = Array.isArray(schedule.days) ? schedule.days : [schedule.days];
        return days.map((day: string) => ({
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          dayOfWeek: day as DayOfWeek
        }));
      }

      return [];
    } catch (error) {
      console.error('Error parsing schedule data:', error);
      return [];
    }
  }

  /**
   * Calculate time overlap between two time slots in minutes
   */
  private calculateTimeOverlap(slot1: TimeSlot, slot2: TimeSlot): number {
    if (slot1.dayOfWeek !== slot2.dayOfWeek) {
      return 0;
    }

    const start1 = this.timeToMinutes(slot1.startTime);
    const end1 = this.timeToMinutes(slot1.endTime);
    const start2 = this.timeToMinutes(slot2.startTime);
    const end2 = this.timeToMinutes(slot2.endTime);

    const overlapStart = Math.max(start1, start2);
    const overlapEnd = Math.min(end1, end2);

    return Math.max(0, overlapEnd - overlapStart);
  }

  /**
   * Convert time string (HH:MM) to minutes since midnight
   */
  private timeToMinutes(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }

  /**
   * Determine conflict severity based on overlap duration
   */
  private determineSeverity(overlapMinutes: number): ConflictSeverity {
    if (overlapMinutes >= 60) return ConflictSeverity.BLOCKING;
    if (overlapMinutes >= 15) return ConflictSeverity.WARNING;
    return ConflictSeverity.INFORMATIONAL;
  }

  /**
   * Generate resolution suggestions for schedule conflicts
   */
  private generateScheduleResolutions(
    overlapMinutes: number,
    existingSection: any,
    targetSection: any
  ): string[] {
    const suggestions: string[] = [];

    if (overlapMinutes <= 15) {
      suggestions.push('Minor overlap - may be acceptable with instructor approval');
    }

    suggestions.push(
      `Drop ${existingSection.course.code} to enroll in ${targetSection.course.code}`,
      'Look for alternative sections with different times',
      'Consider taking one course in a different semester'
    );

    return suggestions;
  }

  /**
   * Calculate current credit hours for a student in a semester
   */
  private async calculateCurrentCredits(studentId: string, semesterId: string): Promise<number> {
    const enrollments = await this.prisma.enrollment.findMany({
      where: {
        studentId,
        status: 'ENROLLED',
        section: { semesterId }
      },
      include: {
        section: {
          include: { course: true }
        }
      }
    });

    return enrollments.reduce((total, enrollment) => {
      return total + (enrollment.section.course.creditHours || 0);
    }, 0);
  }

  /**
   * Analyze all conflicts and provide summary
   */
  private analyzeConflicts(conflicts: ConflictResult[]): ConflictAnalysis {
    const blockingCount = conflicts.filter(c => c.severity === ConflictSeverity.BLOCKING).length;
    const warningCount = conflicts.filter(c => c.severity === ConflictSeverity.WARNING).length;
    const informationalCount = conflicts.filter(c => c.severity === ConflictSeverity.INFORMATIONAL).length;

    const isEnrollmentBlocked = conflicts.some(c => 
      c.severity === ConflictSeverity.BLOCKING && !c.canResolve
    );

    let warningMessage: string | undefined;
    if (blockingCount > 0) {
      warningMessage = 'Blocking conflicts detected. Enrollment is not allowed.';
    } else if (warningCount > 0) {
      warningMessage = 'Warning conflicts detected. Review carefully before enrolling.';
    } else if (informationalCount > 0) {
      warningMessage = 'Minor conflicts detected. Proceed with caution.';
    }

    return {
      conflicts,
      totalConflicts: conflicts.length,
      blockingCount,
      warningCount,
      informationalCount,
      isEnrollmentBlocked,
      warningMessage
    };
  }

  /**
   * Get alternative sections that resolve conflicts
   */
  async findAlternativeSections(
    studentId: string,
    courseId: string,
    semesterId: string
  ): Promise<any[]> {
    const allSections = await this.prisma.section.findMany({
      where: {
        courseId,
        semesterId,
        isActive: true
      },
      include: {
        course: true,
        enrollments: {
          where: { status: 'ENROLLED' }
        }
      }
    });

    const conflictFreeSections = [];

    for (const section of allSections) {
      const analysis = await this.detectEnrollmentConflicts(studentId, section.id);
      
      if (!analysis.isEnrollmentBlocked && analysis.blockingCount === 0) {
        conflictFreeSections.push({
          ...section,
          conflictAnalysis: analysis
        });
      }
    }

    return conflictFreeSections.sort((a, b) => {
      // Sort by conflict score (fewer conflicts first)
      const scoreA = a.conflictAnalysis.totalConflicts;
      const scoreB = b.conflictAnalysis.totalConflicts;
      return scoreA - scoreB;
    });
  }

  /**
   * Batch conflict detection for multiple sections
   */
  async batchConflictDetection(
    studentId: string,
    sectionIds: string[]
  ): Promise<Map<string, ConflictAnalysis>> {
    const results = new Map<string, ConflictAnalysis>();

    for (const sectionId of sectionIds) {
      try {
        const analysis = await this.detectEnrollmentConflicts(studentId, sectionId);
        results.set(sectionId, analysis);
      } catch (error) {
        console.error(`Error analyzing conflicts for section ${sectionId}:`, error);
        results.set(sectionId, {
          conflicts: [],
          totalConflicts: 0,
          blockingCount: 0,
          warningCount: 0,
          informationalCount: 0,
          isEnrollmentBlocked: true,
          warningMessage: 'Error analyzing conflicts'
        });
      }
    }

    return results;
  }

  /**
   * Record detected conflicts in the database
   */
  async recordConflict(
    studentId: string,
    section1Id: string,
    section2Id: string,
    conflictType: ConflictType,
    severity: ConflictSeverity,
    description: string
  ): Promise<void> {
    await this.prisma.scheduleConflict.create({
      data: {
        studentId,
        sectionId1: section1Id,
        sectionId2: section2Id,
        conflictType,
        severity,
        detectedAt: new Date(),
        isResolved: false,
        timeOverlap: { description }
      }
    });
  }

  /**
   * Get existing conflicts for a section
   */
  async getSectionConflicts(sectionId: string): Promise<any[]> {
    return this.prisma.scheduleConflict.findMany({
      where: {
        OR: [
          { sectionId1: sectionId },
          { sectionId2: sectionId }
        ],
        isResolved: false
      },
      include: {
        section1: {
          include: { course: true }
        },
        section2: {
          include: { course: true }
        }
      }
    });
  }
}