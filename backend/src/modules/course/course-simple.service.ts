import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../shared/services/prisma.service';
import { 
  CreateCourseDto, 
  UpdateCourseDto, 
  CourseSearchDto,
  CourseResponseDto,
} from './dto';
import { 
  Prisma,
  $Enums,
} from '@prisma/client';

@Injectable()
export class CourseService {
  constructor(private prisma: PrismaService) {}

  async create(createCourseDto: CreateCourseDto): Promise<any> {
    try {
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

      // Create the course with basic fields
      const course = await this.prisma.course.create({
        data: {
          departmentId: createCourseDto.departmentId,
          code: createCourseDto.code,
          name: createCourseDto.name,
          description: createCourseDto.description,
          creditHours: createCourseDto.creditHours,
          status: 'DRAFT',
          approvalStatus: 'PENDING',
        },
        include: {
          department: true,
        },
      });

      return course;
    } catch (error) {
      console.error('Course creation error:', error);
      throw error;
    }
  }

  async findAll(searchDto: CourseSearchDto = {}): Promise<any[]> {
    try {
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

      const courses = await this.prisma.course.findMany({
        where,
        include: {
          department: true,
        },
        orderBy: {
          code: 'asc',
        },
      });

      return courses;
    } catch (error) {
      console.error('Course search error:', error);
      throw error;
    }
  }

  async findOne(id: string): Promise<any> {
    try {
      const course = await this.prisma.course.findUnique({
        where: { id, deletedAt: null },
        include: {
          department: true,
        },
      });

      if (!course) {
        throw new NotFoundException(`Course with ID ${id} not found`);
      }

      return course;
    } catch (error) {
      console.error('Course fetch error:', error);
      throw error;
    }
  }

  async update(id: string, updateCourseDto: UpdateCourseDto): Promise<any> {
    try {
      const existingCourse = await this.findOne(id);

      // Check if course code is being changed and if it conflicts
      if (updateCourseDto.code && updateCourseDto.code !== existingCourse.code) {
        const conflictingCourse = await this.prisma.course.findFirst({
          where: {
            code: updateCourseDto.code,
            departmentId: updateCourseDto.departmentId || existingCourse.departmentId,
            deletedAt: null,
            NOT: { id },
          },
        });

        if (conflictingCourse) {
          throw new ConflictException(`Course ${updateCourseDto.code} already exists in this department`);
        }
      }

      // Map DTO fields to database fields
      const updateData: any = {};
      
      // Map courseCode to code if provided
      if (updateCourseDto.courseCode) {
        updateData.code = updateCourseDto.courseCode;
      } else if (updateCourseDto.code) {
        updateData.code = updateCourseDto.code;
      }
      
      // Map safe fields
      if (updateCourseDto.name !== undefined) updateData.name = updateCourseDto.name;
      if (updateCourseDto.description !== undefined) updateData.description = updateCourseDto.description;
      if (updateCourseDto.creditHours !== undefined) updateData.creditHours = updateCourseDto.creditHours;
      if (updateCourseDto.contactHours !== undefined) updateData.contactHours = updateCourseDto.contactHours;
      if (updateCourseDto.minCapacity !== undefined) updateData.minCapacity = updateCourseDto.minCapacity;
      if (updateCourseDto.maxCapacity !== undefined) updateData.maxCapacity = updateCourseDto.maxCapacity;
      if (updateCourseDto.level !== undefined) updateData.level = updateCourseDto.level;
      if (updateCourseDto.status !== undefined) updateData.status = updateCourseDto.status;
      if (updateCourseDto.syllabus !== undefined) updateData.syllabus = updateCourseDto.syllabus;
      
      // Map JSON fields
      if (updateCourseDto.learningOutcomes !== undefined) updateData.learningOutcomes = updateCourseDto.learningOutcomes;
      if (updateCourseDto.assessmentMethods !== undefined) updateData.assessmentMethods = updateCourseDto.assessmentMethods;
      if (updateCourseDto.textbooks !== undefined) updateData.textbooks = updateCourseDto.textbooks;
      if (updateCourseDto.fees !== undefined) updateData.fees = updateCourseDto.fees;
      if (updateCourseDto.prerequisitesText !== undefined) updateData.prerequisites = updateCourseDto.prerequisitesText;
      if (updateCourseDto.corequisitesText !== undefined) updateData.corequisites = updateCourseDto.corequisitesText;
      
      // Map date fields
      if (updateCourseDto.effectiveDate !== undefined) updateData.effectiveDate = new Date(updateCourseDto.effectiveDate);
      if (updateCourseDto.expirationDate !== undefined) updateData.expirationDate = new Date(updateCourseDto.expirationDate);
      
      updateData.updatedAt = new Date();

      const course = await this.prisma.course.update({
        where: { id },
        data: updateData,
        include: {
          department: true,
        },
      });

      return course;
    } catch (error) {
      console.error('Course update error:', error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.findOne(id); // Ensure course exists

      await this.prisma.course.update({
        where: { id },
        data: {
          deletedAt: new Date(),
        },
      });
    } catch (error) {
      console.error('Course deletion error:', error);
      throw error;
    }
  }
}