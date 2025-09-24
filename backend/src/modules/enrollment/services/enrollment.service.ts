import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { 
  EnrollmentStatus, 
  WaitlistStatus, 
  PriorityType, 
  CartStatus,
  EnrollmentAction 
} from '@prisma/client';
import {
  CreateEnrollmentRequest,
  EnrollmentResponse,
  WaitlistEntry,
  EnrollmentSearchParams,
  ValidationResult,
  BatchEnrollmentRequest,
  BatchEnrollmentResult,
} from '../dto/enrollment-interfaces.dto';

@Injectable()
export class EnrollmentService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new enrollment for a student in a section
   */
  async createEnrollment(data: CreateEnrollmentRequest): Promise<EnrollmentResponse> {
    // Validate student exists
    const student = await this.prisma.student.findUnique({
      where: { id: data.studentId },
      include: { user: { include: { profile: true } } },
    });

    if (!student) {
      throw new NotFoundException('Student not found');
    }

    // Validate section exists
    const section = await this.prisma.section.findUnique({
      where: { id: data.sectionId },
      include: {
        course: true,
        semester: true,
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
    const currentEnrollment = section.enrollments.length;
    const hasCapacity = currentEnrollment < section.capacity;

    if (!hasCapacity && !data.allowWaitlist) {
      throw new BadRequestException('Section is full and waitlist is not allowed');
    }

    // Perform validation if not bypassed
    if (!data.bypassValidation) {
      const validation = await this.validateEnrollment(data.studentId, data.sectionId);
      if (!validation.canEnroll && !validation.canWaitlist) {
        throw new BadRequestException(`Enrollment validation failed: ${validation.issues.map(i => i.message).join(', ')}`);
      }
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
            include: { user: { include: { profile: true } } },
          },
          section: {
            include: { course: true },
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
          processedBy: student.user.id,
          reason: data.bypassReason || 'Regular enrollment',
        },
      });

      return {
        id: enrollment.id,
        studentId: enrollment.studentId,
        sectionId: enrollment.sectionId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt!,
        droppedAt: enrollment.droppedAt,
        createdAt: enrollment.createdAt,
        updatedAt: enrollment.updatedAt,
      };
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
   * Get enrollment by ID
   */
  async getEnrollment(id: string): Promise<EnrollmentResponse> {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
      include: {
        student: {
          include: { user: { include: { profile: true } } },
        },
        section: {
          include: { course: true },
        },
      },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    return {
      id: enrollment.id,
      studentId: enrollment.studentId,
      sectionId: enrollment.sectionId,
      status: enrollment.status,
      enrolledAt: enrollment.enrolledAt!,
      droppedAt: enrollment.droppedAt,
      createdAt: enrollment.createdAt,
      updatedAt: enrollment.updatedAt,
    };
  }

  /**
   * Search enrollments with filters
   */
  async searchEnrollments(params: EnrollmentSearchParams): Promise<{
    data: EnrollmentResponse[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      studentId,
      sectionId,
      courseId,
      semesterId,
      departmentId,
      status,
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sortBy = 'enrolledAt',
      sortOrder = 'desc',
    } = params;

    const where: any = {};

    if (studentId) where.studentId = studentId;
    if (sectionId) where.sectionId = sectionId;
    if (status) where.status = status;

    if (courseId) {
      where.section = { courseId };
    }

    if (semesterId) {
      where.section = { ...where.section, semesterId };
    }

    if (departmentId) {
      where.section = {
        ...where.section,
        course: { departmentId },
      };
    }

    if (startDate || endDate) {
      where.enrolledAt = {};
      if (startDate) where.enrolledAt.gte = new Date(startDate);
      if (endDate) where.enrolledAt.lte = new Date(endDate);
    }

    const [enrollments, total] = await Promise.all([
      this.prisma.enrollment.findMany({
        where,
        include: {
          student: {
            include: { user: { include: { profile: true } } },
          },
          section: {
            include: { course: true },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.enrollment.count({ where }),
    ]);

    return {
      data: enrollments.map(enrollment => ({
        id: enrollment.id,
        studentId: enrollment.studentId,
        sectionId: enrollment.sectionId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt!,
        droppedAt: enrollment.droppedAt,
        createdAt: enrollment.createdAt,
        updatedAt: enrollment.updatedAt,
      })),
      total,
      page,
      limit,
    };
  }

  /**
   * Drop an enrollment
   */
  async dropEnrollment(id: string, reason?: string): Promise<EnrollmentResponse> {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { id },
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    if (enrollment.status !== EnrollmentStatus.ENROLLED) {
      throw new BadRequestException('Can only drop active enrollments');
    }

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
        processedAt: new Date(),
        reason: reason || 'Student dropped',
      },
    });

    // Process waitlist for this section
    await this.processWaitlistForSection(enrollment.sectionId);

    return {
      id: updatedEnrollment.id,
      studentId: updatedEnrollment.studentId,
      sectionId: updatedEnrollment.sectionId,
      status: updatedEnrollment.status,
      enrolledAt: updatedEnrollment.enrolledAt!,
      droppedAt: updatedEnrollment.droppedAt,
      createdAt: updatedEnrollment.createdAt,
      updatedAt: updatedEnrollment.updatedAt,
    };
  }

  /**
   * Validate enrollment eligibility
   */
  async validateEnrollment(studentId: string, sectionId: string): Promise<ValidationResult> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
      include: {
        enrollments: {
          where: { status: EnrollmentStatus.ENROLLED },
          include: { section: { include: { course: true } } },
        },
      },
    });

    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        course: {
          include: {
            coursePrerequisites: { include: { prerequisite: true } },
            courseCorequisites: { include: { corequisite: true } },
          },
        },
        enrollments: { where: { status: EnrollmentStatus.ENROLLED } },
        waitlists: { where: { status: WaitlistStatus.ACTIVE } },
      },
    });

    if (!student || !section) {
      return {
        isValid: false,
        canEnroll: false,
        canWaitlist: false,
        issues: [{ 
          type: 'NOT_FOUND', 
          severity: 'ERROR', 
          message: 'Student or section not found' 
        }],
        warnings: [],
        capacity: { current: 0, maximum: 0, waitlistCount: 0, available: 0 },
      };
    }

    const issues = [];
    const warnings = [];

    // Check capacity
    const currentEnrollment = section.enrollments.length;
    const waitlistCount = section.waitlists.length;
    const available = Math.max(0, section.capacity - currentEnrollment);

    // Check prerequisites
    for (const prereq of section.course.coursePrerequisites) {
      const hasPrereq = student.enrollments.some(
        enrollment => enrollment.section.courseId === prereq.prerequisiteId
      );
      
      if (!hasPrereq) {
        issues.push({
          type: 'PREREQUISITE_NOT_MET',
          severity: 'ERROR' as const,
          message: `Missing prerequisite: ${prereq.prerequisite.code}`,
          relatedCourse: prereq.prerequisite.code,
          suggestion: `Complete ${prereq.prerequisite.code} before enrolling`,
          bypassable: false,
        });
      }
    }

    // Check for duplicate enrollment
    const alreadyEnrolled = student.enrollments.some(
      enrollment => enrollment.section.courseId === section.courseId
    );

    if (alreadyEnrolled) {
      issues.push({
        type: 'ALREADY_ENROLLED',
        severity: 'ERROR' as const,
        message: 'Student is already enrolled in this course',
        bypassable: false,
      });
    }

    const isValid = issues.length === 0;
    const canEnroll = isValid && available > 0;
    const canWaitlist = isValid && available === 0;

    return {
      isValid,
      canEnroll,
      canWaitlist,
      issues,
      warnings,
      capacity: {
        current: currentEnrollment,
        maximum: section.capacity,
        waitlistCount,
        available,
      },
    };
  }

  /**
   * Add student to waitlist
   */
  private async addToWaitlist(data: {
    studentId: string;
    sectionId: string;
    priorityType: PriorityType;
  }): Promise<WaitlistEntry> {
    // Calculate position based on priority and existing waitlist
    const existingEntries = await this.prisma.waitlist.findMany({
      where: { 
        sectionId: data.sectionId,
        status: WaitlistStatus.ACTIVE,
      },
      orderBy: [
        { priorityType: 'desc' },
        { joinedAt: 'asc' },
      ],
    });

    const position = existingEntries.length + 1;

    const waitlistEntry = await this.prisma.waitlist.create({
      data: {
        studentId: data.studentId,
        sectionId: data.sectionId,
        status: WaitlistStatus.ACTIVE,
        priorityType: data.priorityType,
        position,
        joinedAt: new Date(),
      },
    });

    // Log waitlist history
    await this.prisma.enrollmentHistory.create({
      data: {
        studentId: data.studentId,
        sectionId: data.sectionId,
        action: EnrollmentAction.WAITLISTED,
        status: EnrollmentStatus.DROPPED,
        processedAt: new Date(),
        reason: 'Section at capacity',
      },
    });

    return {
      id: waitlistEntry.id,
      studentId: waitlistEntry.studentId,
      sectionId: waitlistEntry.sectionId,
      status: waitlistEntry.status,
      priorityType: waitlistEntry.priorityType,
      position: waitlistEntry.position,
      addedAt: waitlistEntry.joinedAt,
    };
  }

  /**
   * Process waitlist when capacity becomes available
   */
  private async processWaitlistForSection(sectionId: string): Promise<void> {
    const section = await this.prisma.section.findUnique({
      where: { id: sectionId },
      include: {
        enrollments: { where: { status: EnrollmentStatus.ENROLLED } },
        waitlists: {
          where: { status: WaitlistStatus.ACTIVE },
          orderBy: [
            { priorityType: 'desc' },
            { joinedAt: 'asc' },
          ],
          include: { student: true },
        },
      },
    });

    if (!section) return;

    const currentEnrollment = section.enrollments.length;
    const availableSpots = section.capacity - currentEnrollment;

    if (availableSpots <= 0) return;

    const studentsToEnroll = section.waitlists.slice(0, availableSpots);

    for (const waitlistEntry of studentsToEnroll) {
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
          data: { status: WaitlistStatus.ENROLLED },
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
   * Update waitlist positions after enrollment changes
   */
  private async updateWaitlistPositions(sectionId: string): Promise<void> {
    const waitlistEntries = await this.prisma.waitlist.findMany({
      where: { 
        sectionId,
        status: WaitlistStatus.ACTIVE,
      },
      orderBy: [
        { priorityType: 'desc' },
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
   * Process batch enrollments
   */
  async batchEnroll(data: BatchEnrollmentRequest): Promise<BatchEnrollmentResult> {
    const results = [];
    let successful = 0;
    let failed = 0;
    let waitlisted = 0;

    for (const enrollment of data.enrollments) {
      try {
        const result = await this.createEnrollment(enrollment);
        results.push({
          studentId: enrollment.studentId,
          sectionId: enrollment.sectionId,
          status: 'success' as const,
          enrollmentId: result.id,
        });
        successful++;
      } catch (error) {
        if (error instanceof ConflictException && error.message.includes('waitlist')) {
          results.push({
            studentId: enrollment.studentId,
            sectionId: enrollment.sectionId,
            status: 'waitlisted' as const,
            error: error.message,
          });
          waitlisted++;
        } else {
          results.push({
            studentId: enrollment.studentId,
            sectionId: enrollment.sectionId,
            status: 'failed' as const,
            error: error.message,
          });
          failed++;
        }

        if (!data.continueOnError) {
          break;
        }
      }
    }

    return {
      totalProcessed: results.length,
      successful,
      failed,
      waitlisted,
      results,
    };
  }
}