import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../shared/services/prisma.service';
import { 
  CreateCourseDto, 
  UpdateCourseDto, 
  CourseSearchDto,
  CourseResponseDto,
  CreateCourseScheduleDto,
  PrerequisiteValidationResult,
  CreatePrerequisiteDto,
  CreateCorequisiteDto,
  CourseWithRelationsDto,
} from './dto';
import { 
  Course, 
  CourseStatus, 
  ApprovalStatus,
  PrerequisiteType,
  CorequisiteType,
  Prisma,
} from '@prisma/client';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) {}

  async create(createCourseDto: CreateCourseDto): Promise<CourseResponseDto> {
    // Check if course code already exists in the department
    const existingCourse = await this.prisma.course.findFirst({
      where: {
        code: createCourseDto.code,
        departmentId: createCourseDto.departmentId,
        deletedAt: null,
      },
    });

    if (existingCourse) {
      throw new ConflictException(`Course ${createCourseDto.code} already exists in this department`);
    }

    // Create the course
    // Map DTO fields to database fields
    const createData: any = {};
    
    // Map safe fields
    if (createCourseDto.code !== undefined) createData.code = createCourseDto.code;
    if (createCourseDto.departmentId !== undefined) createData.departmentId = createCourseDto.departmentId;
    if (createCourseDto.name !== undefined) createData.name = createCourseDto.name;
    if (createCourseDto.description !== undefined) createData.description = createCourseDto.description;
    if (createCourseDto.creditHours !== undefined) createData.creditHours = createCourseDto.creditHours;
    if (createCourseDto.contactHours !== undefined) createData.contactHours = createCourseDto.contactHours;
    if (createCourseDto.minCapacity !== undefined) createData.minCapacity = createCourseDto.minCapacity;
    if (createCourseDto.maxCapacity !== undefined) createData.maxCapacity = createCourseDto.maxCapacity;
    if (createCourseDto.level !== undefined) createData.level = createCourseDto.level;
    if (createCourseDto.syllabus !== undefined) createData.syllabus = createCourseDto.syllabus;
    
    // Map JSON fields - check if they exist in CreateCourseDto
    if ('learningOutcomes' in createCourseDto && createCourseDto.learningOutcomes !== undefined) createData.learningOutcomes = createCourseDto.learningOutcomes;
    if ('assessmentMethods' in createCourseDto && createCourseDto.assessmentMethods !== undefined) createData.assessmentMethods = createCourseDto.assessmentMethods;
    if ('textbooks' in createCourseDto && createCourseDto.textbooks !== undefined) createData.textbooks = createCourseDto.textbooks;
    if ('fees' in createCourseDto && createCourseDto.fees !== undefined) createData.fees = createCourseDto.fees;
    if ('prerequisitesText' in createCourseDto && createCourseDto.prerequisitesText !== undefined) createData.prerequisites = createCourseDto.prerequisitesText;
    if ('corequisitesText' in createCourseDto && createCourseDto.corequisitesText !== undefined) createData.corequisites = createCourseDto.corequisitesText;
    
    // Map date fields - check if they exist in CreateCourseDto
    if ('effectiveDate' in createCourseDto && createCourseDto.effectiveDate !== undefined) createData.effectiveDate = new Date(createCourseDto.effectiveDate);
    if ('expirationDate' in createCourseDto && createCourseDto.expirationDate !== undefined) createData.expirationDate = new Date(createCourseDto.expirationDate);
    
    // Set defaults
    createData.status = CourseStatus.DRAFT;
    createData.approvalStatus = ApprovalStatus.PENDING;

    const course = await this.prisma.course.create({
      data: createData,
      include: {
        department: true,
        coursePrerequisites: {
          include: {
            prerequisite: true,
          },
        },
        courseCorequisites: {
          include: {
            corequisite: true,
          },
        },
        courseSchedules: true,
      },
    });

    return this.mapToResponseDto(course);
  }

  async findAll(searchDto: CourseSearchDto = {}): Promise<CourseResponseDto[]> {
    const where: Prisma.CourseWhereInput = {
      deletedAt: null,
    };

    // Build search criteria
    if (searchDto.departmentId) {
      where.departmentId = searchDto.departmentId;
    }

    if (searchDto.level) {
      where.level = searchDto.level;
    }

    if (searchDto.status) {
      where.status = searchDto.status;
    }

    if (searchDto.approvalStatus) {
      where.approvalStatus = searchDto.approvalStatus;
    }

    if (searchDto.search) {
      where.OR = [
        { code: { contains: searchDto.search, mode: 'insensitive' } },
        { name: { contains: searchDto.search, mode: 'insensitive' } },
        { description: { contains: searchDto.search, mode: 'insensitive' } },
      ];
    }

    if (searchDto.minCreditHours) {
      where.creditHours = { gte: searchDto.minCreditHours };
    }

    if (searchDto.maxCreditHours) {
      if (where.creditHours && typeof where.creditHours === 'object') {
        where.creditHours = { 
          ...where.creditHours,
          lte: searchDto.maxCreditHours 
        };
      } else {
        where.creditHours = { lte: searchDto.maxCreditHours };
      }
    }

    if (searchDto.semester) {
      where.sections = {
        some: {
          semesterId: searchDto.semester,
        },
      };
    }

    const courses = await this.prisma.course.findMany({
      where,
      include: {
        department: true,
        coursePrerequisites: {
          include: {
            prerequisite: true,
          },
        },
        courseCorequisites: {
          include: {
            corequisite: true,
          },
        },
        sections: searchDto.includeSchedules ? {
          include: {
            semester: true,
            faculty: true,
          },
        } : false,
      },
      orderBy: {
        code: 'asc',
      },
    });

    return courses.map(course => this.mapToResponseDto(course));
  }

  async findOne(id: string): Promise<CourseResponseDto> {
    const course = await this.prisma.course.findUnique({
      where: { id, deletedAt: null },
      include: {
        department: true,
        coursePrerequisites: {
          include: {
            prerequisite: true,
          },
        },
        courseCorequisites: {
          include: {
            corequisite: true,
          },
        },
        sections: {
          include: {
            semester: true,
            faculty: true,
          },
        },
        approvalHistory: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${id} not found`);
    }

    return this.mapToResponseDto(course);
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<CourseResponseDto> {
    const existingCourse = await this.findOne(id);

    // Check if course code is being changed and if it conflicts
    if (updateCourseDto.courseCode && updateCourseDto.courseCode !== existingCourse.code) {
      const conflictingCourse = await this.prisma.course.findFirst({
        where: {
          code: updateCourseDto.courseCode,
          departmentId: updateCourseDto.departmentId || existingCourse.departmentId,
          deletedAt: null,
          NOT: { id },
        },
      });

      if (conflictingCourse) {
        throw new ConflictException(`Course ${updateCourseDto.courseCode} already exists in this department`);
      }
    }

    // Map DTO fields to database fields
    const updateData: any = {
      ...updateCourseDto,
      updatedAt: new Date(),
    };
    
    // Map courseCode to code if provided
    if (updateCourseDto.courseCode) {
      updateData.code = updateCourseDto.courseCode;
      delete updateData.courseCode;
    }

    const course = await this.prisma.course.update({
      where: { id },
      data: updateData,
      include: {
        department: true,
        coursePrerequisites: {
          include: {
            prerequisite: true,
          },
        },
        courseCorequisites: {
          include: {
            corequisite: true,
          },
        },
        sections: {
          include: {
            semester: true,
            faculty: true,
          },
        },
      },
    });

    return this.mapToResponseDto(course);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id); // Ensure course exists

    await this.prisma.course.update({
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    });
  }

  async validatePrerequisites(courseId: string, studentId: string): Promise<PrerequisiteValidationResult> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        coursePrerequisites: {
          include: {
            prerequisite: true,
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    // Get student's completed courses with grades
    const studentCourses = await this.prisma.enrollment.findMany({
      where: {
        studentId,
        status: 'COMPLETED',
      },
      include: {
        section: {
          include: {
            course: true,
          },
        },
        grades: true,
      },
    });

    const completedCourseIds = new Set(studentCourses.map(sc => sc.section.course.id));
    const gradeMap = new Map();
    
    studentCourses.forEach(sc => {
      if (sc.grades.length > 0) {
        // Get the latest grade
        const latestGrade = sc.grades.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )[0];
        gradeMap.set(sc.section.course.id, latestGrade.letterGrade);
      }
    });

    const result: PrerequisiteValidationResult = {
      isValid: true,
      missingPrerequisites: [],
      insufficientGrades: [],
      waivablePrerequisites: [],
    };

    for (const prereq of course.coursePrerequisites) {
      const prereqCourseId = prereq.prerequisiteId;
      const hasCompleted = completedCourseIds.has(prereqCourseId);

      if (!hasCompleted) {
        if (prereq.isActive) { // Using isActive instead of waivable
          result.waivablePrerequisites.push(prereq.prerequisite.code);
        } else {
          result.missingPrerequisites.push(prereq.prerequisite.code);
          result.isValid = false;
        }
      } else if (prereq.minimumGrade) {
        const studentGrade = gradeMap.get(prereqCourseId);
        if (studentGrade && !this.isGradeSufficient(studentGrade, prereq.minimumGrade)) {
          result.insufficientGrades.push(prereq.prerequisite.code);
          result.isValid = false;
        }
      }
    }

    return result;
  }

  async addPrerequisites(createPrerequisiteDto: CreatePrerequisiteDto): Promise<void> {
    const { courseId, prerequisites } = createPrerequisiteDto;

    // Verify course exists
    await this.findOne(courseId);

    // Validate prerequisite courses exist
    for (const prereq of prerequisites) {
      const prereqCourse = await this.prisma.course.findUnique({
        where: { id: prereq.prerequisiteCourseId },
      });
      if (!prereqCourse) {
        throw new NotFoundException(`Prerequisite course ${prereq.prerequisiteCourseId} not found`);
      }
    }

    // Check for circular dependencies
    for (const prereq of prerequisites) {
      if (await this.hasCircularDependency(courseId, prereq.prerequisiteCourseId)) {
        throw new BadRequestException(`Adding prerequisite would create a circular dependency`);
      }
    }

    // Create prerequisites
    await this.prisma.coursePrerequisite.createMany({
      data: prerequisites.map(prereq => ({
        courseId,
        prerequisiteId: prereq.prerequisiteCourseId,
        type: prereq.type,
        minimumGrade: prereq.minimumGrade,
      })),
    });
  }

  async addCorequisites(createCorequisiteDto: CreateCorequisiteDto): Promise<void> {
    const { courseId, corequisites } = createCorequisiteDto;

    // Verify course exists
    await this.findOne(courseId);

    // Validate corequisite courses exist
    for (const coreq of corequisites) {
      const coreqCourse = await this.prisma.course.findUnique({
        where: { id: coreq.corequisiteCourseId },
      });
      if (!coreqCourse) {
        throw new NotFoundException(`Corequisite course ${coreq.corequisiteCourseId} not found`);
      }
    }

    // Create corequisites
    await this.prisma.courseCorequisite.createMany({
      data: corequisites.map(coreq => ({
        courseId,
        corequisiteId: coreq.corequisiteCourseId,
        type: coreq.type,
      })),
    });
  }

  private async hasCircularDependency(courseId: string, prerequisiteId: string, visited: Set<string> = new Set()): Promise<boolean> {
    if (visited.has(prerequisiteId)) {
      return prerequisiteId === courseId;
    }

    visited.add(prerequisiteId);

    const prerequisites = await this.prisma.coursePrerequisite.findMany({
      where: { courseId: prerequisiteId },
    });

    for (const prereq of prerequisites) {
      if (await this.hasCircularDependency(courseId, prereq.prerequisiteId, new Set(visited))) {
        return true;
      }
    }

    return false;
  }

  private isGradeSufficient(studentGrade: string, minimumGrade: string): boolean {
    // Simple grade comparison - in reality, you'd want a more sophisticated system
    const gradePoints = {
      'A+': 4.0, 'A': 4.0, 'A-': 3.7,
      'B+': 3.3, 'B': 3.0, 'B-': 2.7,
      'C+': 2.3, 'C': 2.0, 'C-': 1.7,
      'D+': 1.3, 'D': 1.0, 'D-': 0.7,
      'F': 0.0,
    };

    return (gradePoints[studentGrade] || 0) >= (gradePoints[minimumGrade] || 0);
  }

  private mapToResponseDto(course: any): CourseResponseDto {
    return {
      id: course.id,
      departmentId: course.departmentId,
      code: course.code,
      courseCode: course.code, // Alias for backwards compatibility
      name: course.name,
      description: course.description,
      creditHours: course.creditHours,
      contactHours: course.contactHours,
      minCapacity: course.minCapacity,
      maxCapacity: course.maxCapacity,
      level: course.level,
      status: course.status,
      approvalStatus: course.approvalStatus,
      version: course.version,
      effectiveDate: course.effectiveDate?.toISOString(),
      expirationDate: course.expirationDate?.toISOString(),
      learningOutcomes: course.learningOutcomes,
      assessmentMethods: course.assessmentMethods,
      textbooks: course.textbooks,
      fees: course.fees,
      isActive: course.isActive,
      isArchived: course.isArchived,
      createdAt: course.createdAt.toISOString(),
      updatedAt: course.updatedAt.toISOString(),
      department: course.department ? {
        id: course.department.id,
        name: course.department.name,
        code: course.department.code,
      } : undefined,
      prerequisites: course.coursePrerequisites?.map((prereq: any) => ({
        id: prereq.id,
        prerequisiteCourseId: prereq.prerequisiteId,
        prerequisiteCourse: {
          id: prereq.prerequisite.id,
          courseCode: prereq.prerequisite.code,
          name: prereq.prerequisite.name,
        },
        type: prereq.type,
        minimumGrade: prereq.minimumGrade,
      })) || [],
      corequisites: course.courseCorequisites?.map((coreq: any) => ({
        id: coreq.id,
        corequisiteCourseId: coreq.corequisiteId,
        corequisiteCourse: {
          id: coreq.corequisite.id,
          courseCode: coreq.corequisite.code,
          name: coreq.corequisite.name,
        },
        type: coreq.type,
      })) || [],
    };
  }
}