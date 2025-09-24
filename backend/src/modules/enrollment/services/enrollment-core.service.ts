import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { 
  EnrollmentStatus, 
  WaitlistStatus, 
  PriorityType, 
  EnrollmentAction 
} from '@prisma/client';

@Injectable()
export class EnrollmentService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new enrollment with validation
   */
  async createEnrollment(data: {
    studentId: string;
    sectionId: string;
    bypassValidation?: boolean;
    bypassReason?: string;
    allowWaitlist?: boolean;
    priorityType?: PriorityType;
    processedBy?: string;
  }) {
    // Validate student exists
    const student = await this.prisma.student.findUnique({
      where: { id: data.studentId },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Validate section exists
    const section = await this.prisma.section.findUnique({
      where: { id: data.sectionId },
      include: {
        course: true,
        enrollments: { where: { status: EnrollmentStatus.ENROLLED } },
      },
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    // Check if student is already enrolled
    const existingEnrollment = await this.prisma.enrollment.findFirst({
      where: {
        studentId: data.studentId,
        sectionId: data.sectionId,
        status: EnrollmentStatus.ENROLLED,
      },
    });

    if (existingEnrollment) {
      throw new ConflictException('Student is already enrolled in this section');
    }

    // Check capacity
    const currentEnrollments = section.enrollments.length;
    const hasCapacity = currentEnrollments < section.capacity;

    if (!hasCapacity && !data.allowWaitlist) {
      throw new BadRequestException('Section is full and waitlist is not allowed');
    }

    // Create enrollment or add to waitlist
    if (hasCapacity) {
      const enrollment = await this.prisma.enrollment.create({
        data: {
          studentId: data.studentId,
          sectionId: data.sectionId,
          status: EnrollmentStatus.ENROLLED,
          enrolledAt: new Date(),
        },
        include: {
          student: {
            include: {
              user: { include: { profile: true } },
            },
          },
          section: {
            include: {
              course: true,
              semester: true,
            },
          },
        },
      });

      // Log enrollment history
      await this.prisma.enrollmentHistory.create({
        data: {
          studentId: data.studentId,
          sectionId: data.sectionId,
          action: EnrollmentAction.ENROLLED,
          status: EnrollmentStatus.ENROLLED,
          processedAt: new Date(),
          reason: data.bypassReason || 'Regular enrollment',
          processedBy: data.processedBy,
          isSystemAction: false,
        },
      });

      return enrollment;
    } else {
      // Add to waitlist
      const waitlistEntry = await this.addToWaitlist({
        studentId: data.studentId,
        sectionId: data.sectionId,
        priorityType: data.priorityType || PriorityType.STANDARD,
      });

      throw new ConflictException(`Section is full. Student added to waitlist at position ${waitlistEntry.position}`);
    }
  }

  /**
   * Get enrollment by ID with comprehensive details
   */
  async getEnrollment(id: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
      include: {
        student: {
          include: { user: { include: { profile: true } } },
        },
        section: {
          include: { 
            course: true,
            semester: true,
          },
        },
        grades: true,
      },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    return enrollment;
  }

  /**
   * Drop an enrollment with automatic waitlist processing
   */
  async dropEnrollment(id: string, reason?: string, processedBy?: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    if (enrollment.status !== EnrollmentStatus.ENROLLED) {
      throw new BadRequestException('Can only drop active enrollments');
    }

    // Update enrollment status
    const updatedEnrollment = await this.prisma.enrollment.update({
      where: { id },
      data: {
        status: EnrollmentStatus.DROPPED,
        droppedAt: new Date(),
      },
    });

    // Log drop history
    await this.prisma.enrollmentHistory.create({
      data: {
        studentId: enrollment.studentId,
        sectionId: enrollment.sectionId,
        action: EnrollmentAction.DROPPED,
        status: EnrollmentStatus.DROPPED,
        previousStatus: EnrollmentStatus.ENROLLED,
        processedAt: new Date(),
        reason: reason || 'Student dropped',
        processedBy,
        isSystemAction: false,
      },
    });

    // Process waitlist for this section
    await this.processWaitlistForSection(enrollment.sectionId);

    return updatedEnrollment;
  }

  /**
   * Get enrollments for a student with filtering
   */
  async getStudentEnrollments(studentId: string, semesterId?: string) {
    const where: any = { 
      studentId,
      status: { in: [EnrollmentStatus.ENROLLED, EnrollmentStatus.DROPPED] },
    };
    
    if (semesterId) {
      where.section = { semesterId };
    }

    return this.prisma.enrollment.findMany({
      where,
      include: {
        section: {
          include: {
            course: true,
            semester: true,
          },
        },
        grades: {
          where: { type: 'FINAL' },
          orderBy: { gradedAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });
  }

  /**
   * Get enrollments for a section with student details
   */
  async getSectionEnrollments(sectionId: string) {
    return this.prisma.enrollment.findMany({
      where: { 
        sectionId,
        status: EnrollmentStatus.ENROLLED,
      },
      include: {
        student: {
          include: { 
            user: { 
              include: { profile: true } 
            },
          },
        },
      },
      orderBy: { enrolledAt: 'asc' },
    });
  }

  /**
   * Add student to waitlist with priority management
   */
  private async addToWaitlist(data: {
    studentId: string;
    sectionId: string;
    priorityType: PriorityType;
    autoEnroll?: boolean;
  }) {
    // Check if already on waitlist
    const existingEntry = await this.prisma.waitlist.findFirst({
      where: {
        studentId: data.studentId,
        sectionId: data.sectionId,
        status: WaitlistStatus.ACTIVE,
      },
    });

    if (existingEntry) {
      throw new ConflictException('Student is already on the waitlist for this section');
    }

    // Calculate position based on priority and existing entries
    const existingEntries = await this.prisma.waitlist.findMany({
      where: { 
        sectionId: data.sectionId,
        status: WaitlistStatus.ACTIVE,
      },
      orderBy: [
        { priority: 'desc' },
        { joinedAt: 'asc' },
      ],
    });

    // Calculate priority score
    const priorityScore = this.calculatePriorityScore(data.priorityType);
    
    // Find position in queue
    let position = 1;
    for (const entry of existingEntries) {
      if (priorityScore > entry.priority) {
        break;
      }
      position++;
    }

    // Update positions of entries that come after
    await this.prisma.waitlist.updateMany({
      where: {
        sectionId: data.sectionId,
        status: WaitlistStatus.ACTIVE,
        position: { gte: position },
      },
      data: {
        position: { increment: 1 },
      },
    });

    // Create waitlist entry
    const waitlistEntry = await this.prisma.waitlist.create({
      data: {
        studentId: data.studentId,
        sectionId: data.sectionId,
        status: WaitlistStatus.ACTIVE,
        priorityType: data.priorityType,
        priority: priorityScore,
        position,
        joinedAt: new Date(),
        autoEnroll: data.autoEnroll ?? true,
      },
    });

    // Log waitlist history
    await this.prisma.enrollmentHistory.create({
      data: {
        studentId: data.studentId,
        sectionId: data.sectionId,
        action: EnrollmentAction.WAITLISTED,
        status: EnrollmentStatus.ENROLLED, // Required field
        processedAt: new Date(),
        reason: 'Section at capacity',
        isSystemAction: false,
      },
    });

    return waitlistEntry;
  }

  /**
   * Process waitlist when capacity becomes available
   */
  private async processWaitlistForSection(sectionId: string): Promise<void> {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        enrollments: { where: { status: EnrollmentStatus.ENROLLED } },
      },
    });

    if (!section) return;

    const currentEnrollments = section.enrollments.length;
    const availableSpots = section.capacity - currentEnrollments;

    if (availableSpots <= 0) return;

    // Get waitlist entries in priority order
    const waitlistEntries = await this.prisma.waitlist.findMany({
      where: { 
        sectionId,
        status: WaitlistStatus.ACTIVE,
        autoEnroll: true,
      },
      orderBy: [
        { priority: 'desc' },
        { joinedAt: 'asc' },
      ],
      take: availableSpots,
    });

    for (const waitlistEntry of waitlistEntries) {
      try {
        // Create enrollment
        await this.prisma.enrollment.create({
          data: {
            studentId: waitlistEntry.studentId,
            sectionId: waitlistEntry.sectionId,
            status: EnrollmentStatus.ENROLLED,
            enrolledAt: new Date(),
          },
        });

        // Update waitlist status
        await this.prisma.waitlist.update({
          where: { id: waitlistEntry.id },
          data: { 
            status: WaitlistStatus.ENROLLED,
            enrolledAt: new Date(),
          },
        });

        // Log enrollment from waitlist
        await this.prisma.enrollmentHistory.create({
          data: {
            studentId: waitlistEntry.studentId,
            sectionId: waitlistEntry.sectionId,
            action: EnrollmentAction.ENROLLED,
            status: EnrollmentStatus.ENROLLED,
            processedAt: new Date(),
            reason: 'Enrolled from waitlist',
            isSystemAction: true,
          },
        });
      } catch (error) {
        console.error('Failed to enroll student from waitlist:', error);
        // Continue processing other students
      }
    }

    // Update positions for remaining waitlist entries
    await this.updateWaitlistPositions(sectionId);
  }

  /**
   * Calculate priority score based on priority type
   */
  private calculatePriorityScore(priorityType: PriorityType): number {
    const scores: Record<PriorityType, number> = {
      [PriorityType.DISABILITY]: 100,
      [PriorityType.VETERAN]: 90,
      [PriorityType.FACULTY]: 85,
      [PriorityType.STAFF]: 82,
      [PriorityType.HONORS]: 80,
      [PriorityType.ATHLETE]: 75,
      [PriorityType.GRADUATE]: 70,
      [PriorityType.SENIOR]: 60,
      [PriorityType.STANDARD]: 50,
    };

    return scores[priorityType] || 50;
  }

  /**
   * Update waitlist positions after enrollment changes
   */
  private async updateWaitlistPositions(sectionId: string): Promise<void> {
    const waitlistEntries = await this.prisma.waitlist.findMany({
      where: { 
        sectionId,
        status: WaitlistStatus.ACTIVE,
      },
      orderBy: [
        { priority: 'desc' },
        { joinedAt: 'asc' },
      ],
    });

    const updates = waitlistEntries.map((entry, index) => 
      this.prisma.waitlist.update({
        where: { id: entry.id },
        data: { position: index + 1 },
      })
    );

    await Promise.all(updates);
  }

  /**
   * Get waitlist for a section
   */
  async getSectionWaitlist(sectionId: string) {
    return this.prisma.waitlist.findMany({
      where: { 
        sectionId,
        status: WaitlistStatus.ACTIVE,
      },
      include: {
        student: {
          include: { user: { include: { profile: true } } },
        },
      },
      orderBy: { position: 'asc' },
    });
  }

  /**
   * Get student's waitlist entries
   */
  async getStudentWaitlist(studentId: string) {
    return this.prisma.waitlist.findMany({
      where: { 
        studentId,
        status: WaitlistStatus.ACTIVE,
      },
      include: {
        section: {
          include: {
            course: true,
            semester: true,
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });
  }

  /**
   * Remove student from waitlist
   */
  async removeFromWaitlist(waitlistId: string, reason?: string, processedBy?: string) {
    const waitlistEntry = await this.prisma.waitlist.findUnique({
      where: { id: waitlistId },
    });

    if (!waitlistEntry) {
      throw new NotFoundException('Waitlist entry not found');
    }

    // Update waitlist status
    await this.prisma.waitlist.update({
      where: { id: waitlistId },
      data: { 
        status: WaitlistStatus.REMOVED,
        removedAt: new Date(),
      },
    });

    // Log removal
    await this.prisma.enrollmentHistory.create({
      data: {
        studentId: waitlistEntry.studentId,
        sectionId: waitlistEntry.sectionId,
        action: EnrollmentAction.DROPPED,
        status: EnrollmentStatus.ENROLLED, // Required field
        processedAt: new Date(),
        reason: reason || 'Removed from waitlist',
        processedBy,
        isSystemAction: false,
      },
    });

    // Update positions for remaining entries
    await this.updateWaitlistPositions(waitlistEntry.sectionId);

    return { success: true, message: 'Removed from waitlist' };
  }
}