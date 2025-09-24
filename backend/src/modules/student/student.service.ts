import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../config/prisma.service';
import { AuditService } from '../audit/audit.service';
import { TranscriptService } from './services/transcript.service';
import {
  CreateStudentDto,
  UpdateStudentDto,
  StudentSearchDto,
  StudentResponseDto,
  StudentListResponseDto,
  ImportResultDto,
  ExportOptionsDto,
  CreateTranscriptDto,
  TranscriptResponseDto,
} from './dto';
import {
  StudentStatus,
  AcademicStanding,
  TranscriptStatus,
  Prisma,
  User,
  Student,
  Profile,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class StudentService {
  private readonly logger = new Logger(StudentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly configService: ConfigService,
    private readonly eventEmitter: EventEmitter2,
    private readonly transcriptService: TranscriptService,
  ) {}

  /**
   * Create a new student with user account and profile
   */
  async createStudent(
    createStudentDto: CreateStudentDto,
    createdBy?: string,
  ): Promise<StudentResponseDto> {
    this.logger.log(`Creating new student: ${createStudentDto.studentId}`);

    // Check if student ID already exists
    const existingStudent = await this.prisma.student.findUnique({
      where: { studentId: createStudentDto.studentId },
    });
    if (existingStudent) {
      throw new ConflictException(`Student ID ${createStudentDto.studentId} already exists`);
    }

    // Check if email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: createStudentDto.userInfo.email },
    });
    if (existingUser) {
      throw new ConflictException(`Email ${createStudentDto.userInfo.email} already exists`);
    }

    // Verify department and program exist
    await this.validateDepartmentAndProgram(
      createStudentDto.departmentId,
      createStudentDto.programId,
    );

    // Validate enrollment business rules
    await this.validateEnrollmentRules(createStudentDto, false);

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        // Generate temporary password for new student
        const tempPassword = this.generateTempPassword();
        const hashedPassword = await bcrypt.hash(tempPassword, 12);

        // Create user account
        const user = await tx.user.create({
          data: {
            email: createStudentDto.userInfo.email,
            password: hashedPassword,
            isActive: true,
            isVerified: false,
          },
        });

        // Create user profile
        const profile = await tx.profile.create({
          data: {
            userId: user.id,
            firstName: createStudentDto.userInfo.firstName,
            lastName: createStudentDto.userInfo.lastName,
            middleName: createStudentDto.userInfo.middleName,
            dateOfBirth: createStudentDto.userInfo.dateOfBirth
              ? new Date(createStudentDto.userInfo.dateOfBirth)
              : null,
            gender: createStudentDto.userInfo.gender,
            phone: createStudentDto.userInfo.phone,
            address: createStudentDto.userInfo.address,
            city: createStudentDto.userInfo.city,
            state: createStudentDto.userInfo.state,
            zipCode: createStudentDto.userInfo.zipCode,
            country: createStudentDto.userInfo.country || 'USA',
          },
        });

        // Assign student role
        const studentRole = await tx.role.findFirst({
          where: { name: 'STUDENT' },
        });
        if (studentRole) {
          await tx.userRole.create({
            data: {
              userId: user.id,
              roleId: studentRole.id,
            },
          });
        }

        // Create student record
        const student = await tx.student.create({
          data: {
            userId: user.id,
            studentId: createStudentDto.studentId,
            departmentId: createStudentDto.departmentId,
            programId: createStudentDto.programId,
            admissionDate: new Date(createStudentDto.admissionDate),
            expectedGradDate: createStudentDto.expectedGradDate
              ? new Date(createStudentDto.expectedGradDate)
              : null,
            admissionType: createStudentDto.admissionType,
            enrollmentType: createStudentDto.enrollmentType,
            residencyStatus: createStudentDto.residencyStatus,
            transferCredits: createStudentDto.transferCredits || 0,
            financialAidEligible: createStudentDto.financialAidEligible || false,
            emergencyContact: createStudentDto.emergencyContact ? JSON.parse(JSON.stringify(createStudentDto.emergencyContact)) : null,
            parentGuardian: createStudentDto.parentGuardian ? JSON.parse(JSON.stringify(createStudentDto.parentGuardian)) : null,
            previousInstitutions: createStudentDto.previousInstitutions ? JSON.parse(JSON.stringify(createStudentDto.previousInstitutions)) : null,
            notes: createStudentDto.notes,
            createdBy,
          },
        });

        return { user, profile, student, tempPassword };
      });

      // Log audit event
      await this.auditService.log({
        userId: createdBy,
        action: 'STUDENT_CREATED',
        resource: 'Student',
        resourceId: result.student.id,
        success: true,
        metadata: {
          studentId: createStudentDto.studentId,
          email: createStudentDto.userInfo.email,
        },
      });

      // Emit student created event
      this.eventEmitter.emit('student.created', {
        student: result.student,
        user: result.user,
        tempPassword: result.tempPassword,
      });

      return await this.findById(result.student.id);
    } catch (error) {
      this.logger.error(`Failed to create student: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to create student');
    }
  }

  /**
   * Get student by ID
   */
  async findById(id: string): Promise<StudentResponseDto> {
    const student = await this.prisma.student.findUnique({
      where: { id, deletedAt: null },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        department: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        program: {
          select: {
            id: true,
            code: true,
            name: true,
            degreeType: true,
            creditHours: true,
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return this.mapToResponseDto(student);
  }

  /**
   * Get student by student ID
   */
  async findByStudentId(studentId: string): Promise<StudentResponseDto> {
    const student = await this.prisma.student.findUnique({
      where: { studentId, deletedAt: null },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        department: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        program: {
          select: {
            id: true,
            code: true,
            name: true,
            degreeType: true,
            creditHours: true,
          },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    return this.mapToResponseDto(student);
  }

  /**
   * Update student information
   */
  async updateStudent(
    id: string,
    updateStudentDto: UpdateStudentDto,
    updatedBy?: string,
  ): Promise<StudentResponseDto> {
    this.logger.log(`Updating student: ${id}`);

    const existingStudent = await this.prisma.student.findUnique({
      where: { id, deletedAt: null },
      include: { user: { include: { profile: true } } },
    });

    if (!existingStudent) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    // Validate department and program if provided
    if (updateStudentDto.departmentId || updateStudentDto.programId) {
      await this.validateDepartmentAndProgram(
        updateStudentDto.departmentId || existingStudent.departmentId,
        updateStudentDto.programId || existingStudent.programId,
      );
    }

    // Validate enrollment business rules
    await this.validateEnrollmentRules(updateStudentDto, true, id);

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        // Update student record
        const student = await tx.student.update({
          where: { id },
          data: {
            departmentId: updateStudentDto.departmentId,
            programId: updateStudentDto.programId,
            expectedGradDate: updateStudentDto.expectedGradDate
              ? new Date(updateStudentDto.expectedGradDate)
              : undefined,
            enrollmentType: updateStudentDto.enrollmentType,
            residencyStatus: updateStudentDto.residencyStatus,
            status: updateStudentDto.status,
            academicStanding: updateStudentDto.academicStanding,
            financialAidEligible: updateStudentDto.financialAidEligible,
            emergencyContact: updateStudentDto.emergencyContact ? JSON.parse(JSON.stringify(updateStudentDto.emergencyContact)) : undefined,
            parentGuardian: updateStudentDto.parentGuardian ? JSON.parse(JSON.stringify(updateStudentDto.parentGuardian)) : undefined,
            notes: updateStudentDto.notes,
            updatedBy,
          },
        });

        // Update profile if provided
        if (updateStudentDto.profile) {
          await tx.profile.update({
            where: { userId: existingStudent.userId },
            data: {
              firstName: updateStudentDto.profile.firstName,
              lastName: updateStudentDto.profile.lastName,
              middleName: updateStudentDto.profile.middleName,
              phone: updateStudentDto.profile.phone,
              address: updateStudentDto.profile.address,
              city: updateStudentDto.profile.city,
              state: updateStudentDto.profile.state,
              zipCode: updateStudentDto.profile.zipCode,
            },
          });
        }

        return student;
      });

      // Log audit event
      await this.auditService.log({
        userId: updatedBy,
        action: 'STUDENT_UPDATED',
        resource: 'Student',
        resourceId: id,
        success: true,
        metadata: {
          changes: updateStudentDto,
        },
      });

      return await this.findById(id);
    } catch (error) {
      this.logger.error(`Failed to update student: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to update student');
    }
  }

  /**
   * Search and filter students with pagination
   */
  async searchStudents(searchDto: StudentSearchDto): Promise<StudentListResponseDto> {
    const { page = 1, limit = 20, sortBy = 'lastName', sortOrder = 'asc' } = searchDto;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.StudentWhereInput = {
      deletedAt: null,
      ...(searchDto.departmentId && { departmentId: searchDto.departmentId }),
      ...(searchDto.programId && { programId: searchDto.programId }),
      ...(searchDto.status && { status: searchDto.status }),
      ...(searchDto.academicStanding && { academicStanding: searchDto.academicStanding }),
      ...(searchDto.enrollmentType && { enrollmentType: searchDto.enrollmentType }),
      ...(searchDto.admissionYear && {
        admissionDate: {
          gte: new Date(`${searchDto.admissionYear}-01-01`),
          lt: new Date(`${searchDto.admissionYear + 1}-01-01`),
        },
      }),
      ...(searchDto.minGpa && { gpa: { gte: searchDto.minGpa } }),
      ...(searchDto.maxGpa && { gpa: { lte: searchDto.maxGpa } }),
      ...(searchDto.search && {
        OR: [
          { studentId: { contains: searchDto.search, mode: 'insensitive' } },
          { user: { email: { contains: searchDto.search, mode: 'insensitive' } } },
          {
            user: {
              profile: {
                OR: [
                  { firstName: { contains: searchDto.search, mode: 'insensitive' } },
                  { lastName: { contains: searchDto.search, mode: 'insensitive' } },
                ],
              },
            },
          },
        ],
      }),
    };

    // Build orderBy clause
    const orderBy = this.buildOrderByClause(sortBy, sortOrder);

    const [students, total] = await Promise.all([
      this.prisma.student.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          user: {
            include: {
              profile: true,
            },
          },
          department: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          program: {
            select: {
              id: true,
              code: true,
              name: true,
              degreeType: true,
              creditHours: true,
            },
          },
        },
      }),
      this.prisma.student.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      students: students.map((student) => this.mapToResponseDto(student)),
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Soft delete student
   */
  async deleteStudent(id: string, deletedBy?: string): Promise<void> {
    this.logger.log(`Soft deleting student: ${id}`);

    const student = await this.prisma.student.findUnique({
      where: { id, deletedAt: null },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    // Validate soft delete constraints
    await this.validateSoftDeleteConstraints(id);

    await this.prisma.student.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        updatedBy: deletedBy,
      },
    });

    // Log audit event
    await this.auditService.log({
      userId: deletedBy,
      action: 'STUDENT_DELETED',
      resource: 'Student',
      resourceId: id,
      success: true,
      metadata: {
        studentId: student.studentId,
      },
    });
  }

  /**
   * Restore soft deleted student
   */
  async restoreStudent(id: string, restoredBy?: string): Promise<StudentResponseDto> {
    this.logger.log(`Restoring student: ${id}`);

    const student = await this.prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    if (!student.deletedAt) {
      throw new BadRequestException(`Student with ID ${id} is not deleted`);
    }

    await this.prisma.student.update({
      where: { id },
      data: {
        deletedAt: null,
        updatedBy: restoredBy,
      },
    });

    // Log audit event
    await this.auditService.log({
      userId: restoredBy,
      action: 'STUDENT_RESTORED',
      resource: 'Student',
      resourceId: id,
      success: true,
      metadata: {
        studentId: student.studentId,
      },
    });

    return await this.findById(id);
  }

  /**
   * Update student academic standing
   */
  async updateAcademicStanding(
    studentId: string,
    academicStanding: AcademicStanding,
    updatedBy?: string,
  ): Promise<void> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // Validate academic standing transition
    this.validateAcademicStandingTransition(
      student.academicStanding,
      academicStanding,
      student.cumulativeGPA || undefined,
    );

    await this.prisma.student.update({
      where: { id: studentId },
      data: {
        academicStanding,
        updatedBy,
      },
    });

    // Log audit event
    await this.auditService.log({
      userId: updatedBy,
      action: 'ACADEMIC_STANDING_UPDATED',
      resource: 'Student',
      resourceId: studentId,
      success: true,
      metadata: {
        previousStanding: student.academicStanding,
        newStanding: academicStanding,
      },
    });
  }

  /**
   * Update student GPA and credits
   */
  async updateAcademicProgress(
    studentId: string,
    data: {
      gpa?: number;
      cumulativeGPA?: number;
      totalCredits?: number;
      completedCredits?: number;
    },
    updatedBy?: string,
  ): Promise<void> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    await this.prisma.student.update({
      where: { id: studentId },
      data: {
        ...data,
        updatedBy,
      },
    });

    // Log audit event
    await this.auditService.log({
      userId: updatedBy,
      action: 'ACADEMIC_PROGRESS_UPDATED',
      resource: 'Student',
      resourceId: studentId,
      success: true,
      metadata: {
        updates: data,
      },
    });
  }

  /**
   * Calculate and update cumulative GPA for a student
   */
  async calculateAndUpdateCumulativeGPA(
    studentId: string,
    updatedBy?: string,
  ): Promise<{ cumulativeGPA: number; totalCredits: number }> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
      include: {
        academicRecords: {
          where: { isActive: true },
          orderBy: { year: 'asc' },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // Calculate cumulative GPA from all academic records
    let totalGradePoints = 0;
    let totalCreditHours = 0;

    for (const record of student.academicRecords) {
      if (record.gpa && record.creditsEarned) {
        totalGradePoints += record.gpa * record.creditsEarned;
        totalCreditHours += record.creditsEarned;
      }
    }

    const cumulativeGpa = totalCreditHours > 0 ? totalGradePoints / totalCreditHours : 0;

    // Update student record
    await this.prisma.student.update({
      where: { id: studentId },
      data: {
        cumulativeGPA: Number(cumulativeGpa.toFixed(2)),
        totalCredits: totalCreditHours,
        updatedBy,
      },
    });

    // Log audit event
    if (updatedBy) {
      await this.auditService.log({
        userId: updatedBy,
        action: 'CUMULATIVE_GPA_CALCULATED',
        resource: 'Student',
        resourceId: studentId,
        success: true,
        metadata: {
          newGPA: Number(cumulativeGpa.toFixed(2)),
          totalCredits: totalCreditHours,
        },
      });
    }

    return {
      cumulativeGPA: Number(cumulativeGpa.toFixed(2)),
      totalCredits: totalCreditHours,
    };
  }

  /**
   * Get academic summary for a student
   */
  async getAcademicSummary(studentId: string): Promise<{
    currentGPA: number;
    cumulativeGPA: number;
    totalCredits: number;
    completedCredits: number;
    academicStanding: AcademicStanding;
    semesterRecords: number;
    lastSemesterGPA?: number;
  }> {
    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
      include: {
        academicRecords: {
          where: { isActive: true },
          orderBy: { year: 'desc' },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    const lastRecord = student.academicRecords[0];

    return {
      currentGPA: student.gpa || 0,
      cumulativeGPA: student.cumulativeGPA || 0,
      totalCredits: student.totalCredits || 0,
      completedCredits: student.completedCredits || 0,
      academicStanding: student.academicStanding,
      semesterRecords: student.academicRecords.length,
      lastSemesterGPA: lastRecord?.gpa,
    };
  }

  /**
   * Get students by department
   */
  async getStudentsByDepartment(departmentId: string): Promise<StudentResponseDto[]> {
    const students = await this.prisma.student.findMany({
      where: {
        departmentId,
        deletedAt: null,
        status: StudentStatus.ACTIVE,
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        department: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        program: {
          select: {
            id: true,
            code: true,
            name: true,
            degreeType: true,
            creditHours: true,
          },
        },
      },
      orderBy: [
        { user: { profile: { lastName: 'asc' } } },
        { user: { profile: { firstName: 'asc' } } },
      ],
    });

    return students.map((student) => this.mapToResponseDto(student));
  }

  /**
   * Get students by program
   */
  async getStudentsByProgram(programId: string): Promise<StudentResponseDto[]> {
    const students = await this.prisma.student.findMany({
      where: {
        programId,
        deletedAt: null,
        status: StudentStatus.ACTIVE,
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        department: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        program: {
          select: {
            id: true,
            code: true,
            name: true,
            degreeType: true,
            creditHours: true,
          },
        },
      },
      orderBy: [
        { user: { profile: { lastName: 'asc' } } },
        { user: { profile: { firstName: 'asc' } } },
      ],
    });

    return students.map((student) => this.mapToResponseDto(student));
  }

  /**
   * Get academic statistics
   */
  async getAcademicStatistics(): Promise<any> {
    const [
      totalStudents,
      activeStudents,
      totalByStatus,
      totalByStanding,
      averageGPA,
      totalByEnrollmentType,
    ] = await Promise.all([
      this.prisma.student.count({
        where: { deletedAt: null },
      }),
      this.prisma.student.count({
        where: { deletedAt: null, status: StudentStatus.ACTIVE },
      }),
      this.prisma.student.groupBy({
        by: ['status'],
        where: { deletedAt: null },
        _count: true,
      }),
      this.prisma.student.groupBy({
        by: ['academicStanding'],
        where: { deletedAt: null, status: StudentStatus.ACTIVE },
        _count: true,
      }),
      this.prisma.student.aggregate({
        where: { deletedAt: null, status: StudentStatus.ACTIVE, gpa: { not: null } },
        _avg: { gpa: true },
      }),
      this.prisma.student.groupBy({
        by: ['enrollmentType'],
        where: { deletedAt: null, status: StudentStatus.ACTIVE },
        _count: true,
      }),
    ]);

    return {
      totalStudents,
      activeStudents,
      byStatus: totalByStatus,
      byAcademicStanding: totalByStanding,
      averageGPA: averageGPA._avg.gpa || 0,
      byEnrollmentType: totalByEnrollmentType,
    };
  }

  // Helper methods

  private async validateDepartmentAndProgram(
    departmentId: string,
    programId: string,
  ): Promise<void> {
    const department = await this.prisma.department.findUnique({
      where: { id: departmentId, isActive: true, deletedAt: null },
    });
    if (!department) {
      throw new BadRequestException(`Department with ID ${departmentId} not found`);
    }

    const program = await this.prisma.program.findUnique({
      where: { id: programId, isActive: true, deletedAt: null },
    });
    if (!program) {
      throw new BadRequestException(`Program with ID ${programId} not found`);
    }

    if (program.departmentId !== departmentId) {
      throw new BadRequestException('Program does not belong to the specified department');
    }
  }

  /**
   * Validate enrollment business rules
   */
  private async validateEnrollmentRules(
    studentData: any,
    isUpdate: boolean = false,
    studentId?: string,
  ): Promise<void> {
    // Check for duplicate student ID
    if (studentData.studentId) {
      const whereClause: any = {
        studentId: studentData.studentId,
        deletedAt: null,
      };
      
      if (isUpdate && studentId) {
        whereClause.id = { not: studentId };
      }
      
      const existingStudent = await this.prisma.student.findFirst({ where: whereClause });
      if (existingStudent) {
        throw new ConflictException(`Student ID ${studentData.studentId} already exists`);
      }
    }

    // Validate GPA range
    if (studentData.gpa !== undefined && (studentData.gpa < 0 || studentData.gpa > 4.0)) {
      throw new BadRequestException('GPA must be between 0.0 and 4.0');
    }

    if (studentData.cumulativeGPA !== undefined && (studentData.cumulativeGPA < 0 || studentData.cumulativeGPA > 4.0)) {
      throw new BadRequestException('Cumulative GPA must be between 0.0 and 4.0');
    }

    // Validate credit hours
    if (studentData.totalCredits !== undefined && studentData.totalCredits < 0) {
      throw new BadRequestException('Total credits cannot be negative');
    }

    if (studentData.completedCredits !== undefined && studentData.completedCredits < 0) {
      throw new BadRequestException('Completed credits cannot be negative');
    }

    // Validate that completed credits don't exceed total credits
    if (studentData.totalCredits !== undefined && studentData.completedCredits !== undefined) {
      if (studentData.completedCredits > studentData.totalCredits) {
        throw new BadRequestException('Completed credits cannot exceed total credits');
      }
    }

    // Validate graduation date is after admission date
    if (studentData.admissionDate && studentData.graduationDate) {
      const admission = new Date(studentData.admissionDate);
      const graduation = new Date(studentData.graduationDate);
      if (graduation <= admission) {
        throw new BadRequestException('Graduation date must be after admission date');
      }
    }

    // Validate expected graduation date is after admission date
    if (studentData.admissionDate && studentData.expectedGradDate) {
      const admission = new Date(studentData.admissionDate);
      const expectedGrad = new Date(studentData.expectedGradDate);
      if (expectedGrad <= admission) {
        throw new BadRequestException('Expected graduation date must be after admission date');
      }
    }
  }

  /**
   * Validate academic standing transitions
   */
  private validateAcademicStandingTransition(
    currentStanding: AcademicStanding,
    newStanding: AcademicStanding,
    currentGPA?: number,
  ): void {
    // Business rules for academic standing transitions
    const standingRules = {
      [AcademicStanding.GOOD_STANDING]: {
        minGPA: 2.0,
        allowedTransitions: [AcademicStanding.PROBATION, AcademicStanding.SUSPENSION],
      },
      [AcademicStanding.PROBATION]: {
        maxGPA: 2.0,
        allowedTransitions: [AcademicStanding.GOOD_STANDING, AcademicStanding.SUSPENSION, AcademicStanding.DISMISSAL],
      },
      [AcademicStanding.SUSPENSION]: {
        allowedTransitions: [AcademicStanding.PROBATION, AcademicStanding.DISMISSAL],
      },
      [AcademicStanding.DISMISSAL]: {
        allowedTransitions: [], // Final state
      },
    };

    // Check if transition is allowed
    const currentRules = standingRules[currentStanding];
    if (!currentRules.allowedTransitions.includes(newStanding)) {
      throw new BadRequestException(
        `Invalid academic standing transition from ${currentStanding} to ${newStanding}`,
      );
    }

    // Check GPA requirements
    if (newStanding === AcademicStanding.GOOD_STANDING && currentGPA && currentGPA < 2.0) {
      throw new BadRequestException(
        'Student GPA must be at least 2.0 to be in good standing',
      );
    }
  }

  /**
   * Validate soft delete constraints
   */
  private async validateSoftDeleteConstraints(studentId: string): Promise<void> {
    // Check for active enrollments
    const activeEnrollments = await this.prisma.enrollment.count({
      where: {
        studentId,
        status: 'ENROLLED',
      },
    });

    if (activeEnrollments > 0) {
      throw new BadRequestException(
        'Cannot delete student with active enrollments. Please withdraw from all courses first.',
      );
    }

    // Check for pending transcripts
    const pendingTranscripts = await this.prisma.transcript.count({
      where: {
        studentId,
        status: TranscriptStatus.PENDING,
      },
    });

    if (pendingTranscripts > 0) {
      throw new BadRequestException(
        'Cannot delete student with pending transcript requests. Please complete or cancel pending requests first.',
      );
    }
  }

  private generateTempPassword(): string {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  private buildOrderByClause(sortBy: string, sortOrder: string): any {
    const validSortFields = ['lastName', 'firstName', 'studentId', 'gpa', 'admissionDate'];
    
    if (!validSortFields.includes(sortBy)) {
      sortBy = 'lastName';
    }

    switch (sortBy) {
      case 'lastName':
        return { user: { profile: { lastName: sortOrder } } };
      case 'firstName':
        return { user: { profile: { firstName: sortOrder } } };
      default:
        return { [sortBy]: sortOrder };
    }
  }

  private mapToResponseDto(student: any): StudentResponseDto {
    return {
      id: student.id,
      studentId: student.studentId,
      status: student.status,
      academicStanding: student.academicStanding,
      admissionDate: student.admissionDate,
      expectedGradDate: student.expectedGradDate,
      graduationDate: student.graduationDate,
      gpa: student.gpa || 0.0,
      cumulativeGPA: student.cumulativeGPA || 0.0,
      totalCredits: student.totalCredits,
      completedCredits: student.completedCredits,
      enrollmentType: student.enrollmentType,
      residencyStatus: student.residencyStatus,
      user: {
        id: student.user.id,
        email: student.user.email,
        profile: {
          firstName: student.user.profile.firstName,
          lastName: student.user.profile.lastName,
          middleName: student.user.profile.middleName,
          phone: student.user.profile.phone,
          dateOfBirth: student.user.profile.dateOfBirth,
          gender: student.user.profile.gender,
          address: student.user.profile.address,
          city: student.user.profile.city,
          state: student.user.profile.state,
          zipCode: student.user.profile.zipCode,
          country: student.user.profile.country,
          avatar: student.user.profile.avatar,
        },
      },
      department: student.department,
      program: student.program,
      createdAt: student.createdAt,
      updatedAt: student.updatedAt,
    };
  }

  /**
   * Get student by ID
   */
  async getStudentById(id: string): Promise<StudentResponseDto> {
    this.logger.log(`Getting student by ID: ${id}`);

    const student = await this.prisma.student.findUnique({
      where: { id, deletedAt: null },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        department: true,
        program: true,
        academicRecords: {
          orderBy: { year: 'desc' },
          take: 5, // Last 5 semesters
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    return this.mapToResponseDto(student);
  }

  /**
   * Add academic record for student
   */
  async addAcademicRecord(studentId: string, createDto: any): Promise<any> {
    this.logger.log(`Adding academic record for student: ${studentId}`);

    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    const academicRecord = await this.prisma.academicRecord.create({
      data: {
        studentId,
        ...createDto,
      },
    });

    // Emit event for academic record creation
    this.eventEmitter.emit('student.academicRecord.created', {
      studentId,
      academicRecordId: academicRecord.id,
    });

    return academicRecord;
  }

  /**
   * Get student academic records
   */
  async getStudentAcademicRecords(studentId: string): Promise<any[]> {
    this.logger.log(`Getting academic records for student: ${studentId}`);

    const records = await this.prisma.academicRecord.findMany({
      where: { studentId },
      orderBy: { year: 'desc' },
    });

    return records;
  }

  /**
   * Update academic record
   */
  async updateAcademicRecord(recordId: string, updateDto: any): Promise<any> {
    this.logger.log(`Updating academic record: ${recordId}`);

    const record = await this.prisma.academicRecord.findUnique({
      where: { id: recordId },
    });

    if (!record) {
      throw new NotFoundException(`Academic record with ID ${recordId} not found`);
    }

    const updatedRecord = await this.prisma.academicRecord.update({
      where: { id: recordId },
      data: updateDto,
    });

    return updatedRecord;
  }

  /**
   * Calculate and update student GPA
   */
  async calculateAndUpdateGpa(studentId: string): Promise<StudentResponseDto> {
    this.logger.log(`Calculating GPA for student: ${studentId}`);

    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
      include: {
        academicRecords: true,
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // Calculate GPA based on academic records
    let totalGradePoints = 0;
    let totalCreditHours = 0;

    student.academicRecords.forEach(record => {
      if (record.gpa && record.creditsEarned) {
        totalGradePoints += record.gpa * record.creditsEarned;
        totalCreditHours += record.creditsEarned;
      }
    });

    const cumulativeGpa = totalCreditHours > 0 ? totalGradePoints / totalCreditHours : 0;

    const updatedStudent = await this.prisma.student.update({
      where: { id: studentId },
      data: {
        cumulativeGPA: Number(cumulativeGpa.toFixed(2)),
        totalCredits: totalCreditHours,
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        department: true,
        program: true,
      },
    });

    return this.mapToResponseDto(updatedStudent);
  }

  /**
   * Upload profile photo
   */
  async uploadProfilePhoto(studentId: string, file: any, uploadDto: any): Promise<any> {
    this.logger.log(`Uploading profile photo for student: ${studentId}`);

    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
      include: { user: { include: { profile: true } } },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // In a real implementation, you would upload to cloud storage
    const photoUrl = `/uploads/students/${studentId}/profile/${file.filename}`;

    await this.prisma.profile.update({
      where: { userId: student.userId },
      data: {
        avatar: photoUrl,
      },
    });

    return { success: true, photoUrl };
  }

  /**
   * Upload documents
   */
  async uploadDocuments(studentId: string, files: any[], uploadDto: any): Promise<any> {
    this.logger.log(`Uploading documents for student: ${studentId}`);

    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // In a real implementation, you would handle file uploads to cloud storage
    const uploadedFiles = files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      size: file.size,
      url: `/uploads/students/${studentId}/documents/${file.filename}`,
    }));

    return { success: true, files: uploadedFiles };
  }

  /**
   * Get student documents
   */
  async getStudentDocuments(studentId: string): Promise<any[]> {
    this.logger.log(`Getting documents for student: ${studentId}`);

    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    // In a real implementation, you would fetch from a document storage service
    return [];
  }

  /**
   * Import students from file
   */
  async importStudents(file: any, importDto: any): Promise<any> {
    this.logger.log(`Importing students from file: ${file.filename}`);

    // In a real implementation, you would parse CSV/Excel and process students
    return {
      success: true,
      totalRows: 0,
      successCount: 0,
      errorCount: 0,
      errors: [],
    };
  }

  /**
   * Export students to file
   */
  async exportStudents(exportDto: any): Promise<any> {
    this.logger.log(`Exporting students in format: ${exportDto.format}`);

    // In a real implementation, you would generate the file based on format
    return {
      success: true,
      filename: `students_export_${Date.now()}.${exportDto.format}`,
      contentType: exportDto.format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      buffer: Buffer.from(''), // Empty buffer for now
    };
  }

  /**
   * Generate transcript
   */
  async generateTranscript(
    studentId: string, 
    createTranscriptDto: CreateTranscriptDto,
    requestedBy: string = 'system'
  ): Promise<TranscriptResponseDto> {
    this.logger.log(`Generating transcript for student: ${studentId}`);

    const student = await this.prisma.student.findUnique({
      where: { id: studentId, deletedAt: null },
      include: {
        user: { include: { profile: true } },
        department: true,
        program: true,
        academicRecords: {
          where: { isActive: true },
          orderBy: { year: 'asc' },
        },
      },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${studentId} not found`);
    }

    const transcript = await this.prisma.transcript.create({
      data: {
        studentId,
        type: createTranscriptDto.type,
        recipientName: createTranscriptDto.recipientName,
        recipientEmail: createTranscriptDto.recipientEmail,
        recipientAddress: createTranscriptDto.recipientAddress,
        notes: createTranscriptDto.notes,
        requestDate: createTranscriptDto.requestedDate ? new Date(createTranscriptDto.requestedDate) : new Date(),
        status: TranscriptStatus.PENDING,
        generatedBy: requestedBy,
      },
    });

    try {
      // Generate PDF using TranscriptService
      const pdfBuffer = await this.transcriptService.generateTranscriptPdf(studentId, createTranscriptDto);
      
      // Update transcript status to completed
      const updatedTranscript = await this.prisma.transcript.update({
        where: { id: transcript.id },
        data: {
          status: TranscriptStatus.COMPLETED,
          generatedDate: new Date(),
          fileUrl: `transcripts/${transcript.id}.pdf`,
        },
        include: {
          student: {
            include: {
              user: { include: { profile: true } },
              department: true,
              program: true,
            },
          },
        },
      });

      // Emit event
      this.eventEmitter.emit('transcript.generated', {
        transcriptId: updatedTranscript.id,
        studentId,
        type: createTranscriptDto.type,
        requestedBy,
      });

      return {
        id: updatedTranscript.id,
        studentId: updatedTranscript.studentId,
        type: updatedTranscript.type,
        status: updatedTranscript.status,
        requestDate: updatedTranscript.requestDate,
        generatedDate: updatedTranscript.generatedDate,
        fileUrl: updatedTranscript.fileUrl,
        recipientName: updatedTranscript.recipientName,
        recipientEmail: updatedTranscript.recipientEmail,
        recipientAddress: updatedTranscript.recipientAddress,
        notes: updatedTranscript.notes,
        generatedBy: updatedTranscript.generatedBy,
        createdAt: updatedTranscript.createdAt,
        updatedAt: updatedTranscript.updatedAt,
        student: {
          id: updatedTranscript.student.id,
          studentId: updatedTranscript.student.studentId,
          user: {
            profile: {
              firstName: updatedTranscript.student.user.profile?.firstName || '',
              lastName: updatedTranscript.student.user.profile?.lastName || '',
              middleName: updatedTranscript.student.user.profile?.middleName || undefined,
            },
          },
          department: {
            name: updatedTranscript.student.department.name,
            code: updatedTranscript.student.department.code,
          },
          program: {
            name: updatedTranscript.student.program.name,
            code: updatedTranscript.student.program.code,
            degreeType: updatedTranscript.student.program.degreeType,
          },
        },
      };
    } catch (error) {
      await this.prisma.transcript.update({
        where: { id: transcript.id },
        data: {
          status: TranscriptStatus.FAILED,
        },
      });

      throw new InternalServerErrorException('Failed to generate transcript PDF');
    }
  }

  /**
   * Get student transcripts
   */
  async getStudentTranscripts(studentId: string): Promise<TranscriptResponseDto[]> {
    this.logger.log(`Getting transcripts for student: ${studentId}`);

    const transcripts = await this.prisma.transcript.findMany({
      where: { studentId },
      include: {
        student: {
          include: {
            user: { include: { profile: true } },
            department: true,
            program: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return transcripts.map(transcript => ({
      id: transcript.id,
      studentId: transcript.studentId,
      type: transcript.type,
      status: transcript.status,
      requestDate: transcript.requestDate,
      generatedDate: transcript.generatedDate,
      fileUrl: transcript.fileUrl,
      recipientName: transcript.recipientName,
      recipientEmail: transcript.recipientEmail,
      recipientAddress: transcript.recipientAddress,
      purpose: transcript.purpose,
      notes: transcript.notes,
      generatedBy: transcript.generatedBy,
      createdAt: transcript.createdAt,
      updatedAt: transcript.updatedAt,
      student: {
        id: transcript.student.id,
        studentId: transcript.student.studentId,
        user: {
          profile: {
            firstName: transcript.student.user.profile?.firstName || '',
            lastName: transcript.student.user.profile?.lastName || '',
            middleName: transcript.student.user.profile?.middleName || undefined,
          },
        },
        department: {
          name: transcript.student.department.name,
          code: transcript.student.department.code,
        },
        program: {
          name: transcript.student.program.name,
          code: transcript.student.program.code,
          degreeType: transcript.student.program.degreeType,
        },
      },
    }));
  }

  /**
   * Download transcript PDF
   */
  async downloadTranscript(transcriptId: string): Promise<any> {
    this.logger.log(`Downloading transcript: ${transcriptId}`);

    const transcript = await this.prisma.transcript.findUnique({
      where: { id: transcriptId },
      include: {
        student: {
          include: {
            user: { include: { profile: true } },
            department: true,
            program: true,
            academicRecords: true,
          },
        },
      },
    });

    if (!transcript) {
      throw new NotFoundException(`Transcript with ID ${transcriptId} not found`);
    }

    // In a real implementation, you would generate PDF
    return {
      filename: `transcript_${transcript.student.studentId}_${Date.now()}.pdf`,
      buffer: Buffer.from(''), // Empty buffer for now
    };
  }

  /**
   * Perform bulk action on students
   */
  async performBulkAction(bulkActionDto: any): Promise<any> {
    this.logger.log(`Performing bulk action: ${bulkActionDto.action} on ${bulkActionDto.studentIds.length} students`);

    const results = {
      success: 0,
      failed: 0,
      errors: [],
    };

    for (const studentId of bulkActionDto.studentIds) {
      try {
        switch (bulkActionDto.action) {
          case 'activate':
            await this.activateStudent(studentId);
            break;
          case 'deactivate':
            await this.deactivateStudent(studentId, bulkActionDto.reason);
            break;
          case 'updateStatus':
            await this.updateStudentStatus(studentId, bulkActionDto.parameters.status, bulkActionDto.reason);
            break;
          // Add more cases as needed
        }
        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          studentId,
          error: error.message,
        });
      }
    }

    return results;
  }

  /**
   * Get enrollment statistics
   */
  async getEnrollmentStatistics(): Promise<any> {
    this.logger.log('Getting enrollment statistics');

    const stats = await this.prisma.student.groupBy({
      by: ['status', 'enrollmentType'],
      where: { deletedAt: null },
      _count: true,
    });

    return stats;
  }

  /**
   * Get academic performance analytics
   */
  async getAcademicPerformanceAnalytics(filters: any): Promise<any> {
    this.logger.log('Getting academic performance analytics');

    // Implementation would depend on specific analytics requirements
    return {};
  }

  /**
   * Advanced search
   */
  async advancedSearch(query: string, filters: any): Promise<any> {
    this.logger.log(`Performing advanced search with query: ${query}`);

    // Implementation would include complex search logic
    return this.searchStudents({ search: query, ...filters });
  }

  /**
   * Update student status
   */
  async updateStudentStatus(id: string, status: string, reason?: string): Promise<StudentResponseDto> {
    this.logger.log(`Updating student status: ${id} to ${status}`);

    const student = await this.prisma.student.findUnique({
      where: { id, deletedAt: null },
    });

    if (!student) {
      throw new NotFoundException(`Student with ID ${id} not found`);
    }

    const updatedStudent = await this.prisma.student.update({
      where: { id },
      data: {
        status: status as StudentStatus,
      },
      include: {
        user: { include: { profile: true } },
        department: true,
        program: true,
      },
    });

    return this.mapToResponseDto(updatedStudent);
  }

  /**
   * Activate student
   */
  async activateStudent(id: string): Promise<StudentResponseDto> {
    return this.updateStudentStatus(id, 'ACTIVE', 'Account activated');
  }

  /**
   * Deactivate student
   */
  async deactivateStudent(id: string, reason?: string): Promise<StudentResponseDto> {
    return this.updateStudentStatus(id, 'INACTIVE', reason || 'Account deactivated');
  }
}