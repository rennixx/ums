import { Injectable, NotFoundException, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { 
  CreateScheduleBlockDto, 
  UpdateScheduleBlockDto, 
  ScheduleQueryDto
} from '../dto/scheduling.dto';
import { 
  DayOfWeek,
  Prisma,
  ScheduleBlock,
  ScheduleBlockType,
  ScheduleStatus
} from '@prisma/client';

export interface ScheduleConflict {
  type: 'FACULTY_CONFLICT' | 'ROOM_CONFLICT' | 'STUDENT_CONFLICT' | 'TIME_OVERLAP';
  description: string;
  conflictingBlocks: string[];
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  suggestedResolution?: string;
}

export interface ScheduleMetrics {
  totalBlocks: number;
  activeBlocks: number;
  conflictCount: number;
  roomUtilization: number;
  facultyUtilization: number;
}

@Injectable()
export class ScheduleBlockService {
  private readonly logger = new Logger(ScheduleBlockService.name);

  constructor(private prisma: PrismaService) {}

  // Core CRUD Operations
  async create(createDto: CreateScheduleBlockDto): Promise<ScheduleBlock> {
    try {
      // Validate dependencies exist
      await this.validateDependencies(createDto);

      // Basic conflict detection
      const hasConflicts = await this.checkBasicConflicts(createDto);
      if (hasConflicts && !createDto.overrideConflicts) {
        throw new ConflictException('Schedule conflicts detected');
      }

      const scheduleBlock = await this.prisma.scheduleBlock.create({
        data: {
          semesterId: createDto.semesterId,
          courseId: createDto.courseId,
          sectionId: createDto.sectionId,
          facultyId: createDto.facultyId,
          roomId: createDto.roomId,
          timeSlotId: createDto.timeSlotId,
          title: createDto.title,
          type: createDto.type ? (createDto.type as ScheduleBlockType) : ScheduleBlockType.COURSE_LECTURE,
          status: createDto.status ? (createDto.status as ScheduleStatus) : ScheduleStatus.SCHEDULED,
          priority: createDto.priority || 0,
          isRecurring: createDto.isRecurring ?? true,
          startDate: new Date(createDto.startDate),
          endDate: new Date(createDto.endDate),
          exceptions: createDto.exceptions || null,
          notes: createDto.notes,
          metadata: createDto.metadata || null,
          createdBy: createDto.createdBy
        },
        include: this.getIncludeOptions()
      });

      this.logger.log(`Created schedule block: ${scheduleBlock.id}`);
      return scheduleBlock;

    } catch (error) {
      this.logger.error(`Error creating schedule block: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findMany(query: ScheduleQueryDto): Promise<{
    scheduleBlocks: ScheduleBlock[];
    pagination: { total: number; page: number; limit: number; totalPages: number };
    filters: any;
  }> {
    try {
      const where = this.buildWhereClause(query);
      const include = this.getIncludeOptions(query.includeDetails);

      const [scheduleBlocks, total] = await Promise.all([
        this.prisma.scheduleBlock.findMany({
          where,
          include,
          orderBy: this.buildOrderBy(query.sortBy, query.sortOrder),
          skip: query.skip || 0,
          take: query.limit || 50
        }),
        this.prisma.scheduleBlock.count({ where })
      ]);

      return {
        scheduleBlocks,
        pagination: {
          total,
          page: Math.floor((query.skip || 0) / (query.limit || 50)) + 1,
          limit: query.limit || 50,
          totalPages: Math.ceil(total / (query.limit || 50))
        },
        filters: where
      };

    } catch (error) {
      this.logger.error(`Error finding schedule blocks: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findOne(id: string, includeDetails = true): Promise<ScheduleBlock> {
    try {
      const scheduleBlock = await this.prisma.scheduleBlock.findUnique({
        where: { id },
        include: this.getIncludeOptions(includeDetails)
      });

      if (!scheduleBlock) {
        throw new NotFoundException(`Schedule block with ID ${id} not found`);
      }

      return scheduleBlock;

    } catch (error) {
      this.logger.error(`Error finding schedule block ${id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  async update(id: string, updateDto: UpdateScheduleBlockDto): Promise<ScheduleBlock> {
    try {
      // Verify schedule block exists
      const existingBlock = await this.findOne(id, false);

      // Validate dependencies if they're being updated
      if (this.hasSchedulingUpdates(updateDto)) {
        await this.validateDependencies({
          ...existingBlock,
          ...updateDto
        } as any);
      }

      const updatedBlock = await this.prisma.scheduleBlock.update({
        where: { id },
        data: {
          semesterId: updateDto.semesterId,
          courseId: updateDto.courseId,
          sectionId: updateDto.sectionId,
          facultyId: updateDto.facultyId,
          roomId: updateDto.roomId,
          timeSlotId: updateDto.timeSlotId,
          title: updateDto.title,
          type: updateDto.type ? (updateDto.type as ScheduleBlockType) : undefined,
          status: updateDto.status ? (updateDto.status as ScheduleStatus) : undefined,
          priority: updateDto.priority,
          isRecurring: updateDto.isRecurring,
          startDate: updateDto.startDate ? new Date(updateDto.startDate) : undefined,
          endDate: updateDto.endDate ? new Date(updateDto.endDate) : undefined,
          exceptions: updateDto.exceptions,
          notes: updateDto.notes,
          metadata: updateDto.metadata,
          approvedBy: updateDto.approvedBy,
          approvedAt: updateDto.approvedAt ? new Date(updateDto.approvedAt) : undefined,
          updatedAt: new Date()
        },
        include: this.getIncludeOptions()
      });

      this.logger.log(`Updated schedule block: ${id}`);
      return updatedBlock;

    } catch (error) {
      this.logger.error(`Error updating schedule block ${id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  async delete(id: string): Promise<{ success: boolean; message: string }> {
    try {
      await this.findOne(id, false); // Verify exists

      await this.prisma.scheduleBlock.delete({
        where: { id }
      });

      this.logger.log(`Deleted schedule block: ${id}`);
      return {
        success: true,
        message: `Schedule block ${id} successfully deleted`
      };

    } catch (error) {
      this.logger.error(`Error deleting schedule block ${id}: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Conflict Detection
  async getConflicts(semesterId: string): Promise<ScheduleConflict[]> {
    try {
      const scheduleBlocks = await this.prisma.scheduleBlock.findMany({
        where: { 
          semesterId,
          status: ScheduleStatus.SCHEDULED
        },
        include: {
          course: true,
          faculty: true,
          room: true,
          timeSlot: true
        }
      });

      const conflicts: ScheduleConflict[] = [];

      // Simple conflict detection - same time slot, faculty, or room
      for (let i = 0; i < scheduleBlocks.length; i++) {
        for (let j = i + 1; j < scheduleBlocks.length; j++) {
          const block1 = scheduleBlocks[i];
          const block2 = scheduleBlocks[j];

          // Check time overlap (same time slot for simplicity)
          if (block1.timeSlotId === block2.timeSlotId) {
            // Faculty conflict
            if (block1.facultyId && block2.facultyId && block1.facultyId === block2.facultyId) {
              conflicts.push({
                type: 'FACULTY_CONFLICT',
                description: `Faculty member scheduled for multiple classes at the same time`,
                conflictingBlocks: [block1.id, block2.id],
                severity: 'HIGH',
                suggestedResolution: 'Assign different faculty member or change time slot'
              });
            }

            // Room conflict
            if (block1.roomId && block2.roomId && block1.roomId === block2.roomId) {
              conflicts.push({
                type: 'ROOM_CONFLICT',
                description: `Room booked for multiple classes at the same time`,
                conflictingBlocks: [block1.id, block2.id],
                severity: 'CRITICAL',
                suggestedResolution: 'Choose different room or change time slot'
              });
            }
          }
        }
      }

      return conflicts;

    } catch (error) {
      this.logger.error(`Error getting conflicts for semester ${semesterId}: ${error.message}`, error.stack);
      return [];
    }
  }

  // Analytics & Metrics
  async getScheduleMetrics(semesterId: string): Promise<ScheduleMetrics> {
    try {
      const [
        totalBlocks,
        activeBlocks
      ] = await Promise.all([
        this.prisma.scheduleBlock.count({ where: { semesterId } }),
        this.prisma.scheduleBlock.count({ 
          where: { semesterId, status: ScheduleStatus.SCHEDULED } 
        })
      ]);

      const conflicts = await this.getConflicts(semesterId);

      return {
        totalBlocks,
        activeBlocks,
        conflictCount: conflicts.length,
        roomUtilization: 0, // TODO: Calculate utilization
        facultyUtilization: 0 // TODO: Calculate utilization
      };

    } catch (error) {
      this.logger.error(`Error getting schedule metrics: ${error.message}`, error.stack);
      throw error;
    }
  }

  // Helper Methods
  private async validateDependencies(data: any): Promise<void> {
    const validations = [];

    if (data.courseId) {
      validations.push(
        this.prisma.course.findUnique({ where: { id: data.courseId } })
          .then(course => {
            if (!course) throw new NotFoundException(`Course ${data.courseId} not found`);
          })
      );
    }

    if (data.sectionId) {
      validations.push(
        this.prisma.section.findUnique({ where: { id: data.sectionId } })
          .then(section => {
            if (!section) throw new NotFoundException(`Section ${data.sectionId} not found`);
          })
      );
    }

    if (data.facultyId) {
      validations.push(
        this.prisma.faculty.findUnique({ where: { id: data.facultyId } })
          .then(faculty => {
            if (!faculty) throw new NotFoundException(`Faculty ${data.facultyId} not found`);
          })
      );
    }

    if (data.roomId) {
      validations.push(
        this.prisma.room.findUnique({ where: { id: data.roomId } })
          .then(room => {
            if (!room) throw new NotFoundException(`Room ${data.roomId} not found`);
          })
      );
    }

    if (data.timeSlotId) {
      validations.push(
        this.prisma.timeSlot.findUnique({ where: { id: data.timeSlotId } })
          .then(timeSlot => {
            if (!timeSlot) throw new NotFoundException(`Time slot ${data.timeSlotId} not found`);
          })
      );
    }

    await Promise.all(validations);
  }

  private async checkBasicConflicts(createDto: CreateScheduleBlockDto): Promise<boolean> {
    // Simple conflict check
    const existingBlocks = await this.prisma.scheduleBlock.findMany({
      where: {
        timeSlotId: createDto.timeSlotId,
        status: ScheduleStatus.SCHEDULED,
        OR: [
          { facultyId: createDto.facultyId },
          { roomId: createDto.roomId }
        ]
      }
    });

    return existingBlocks.length > 0;
  }

  private getIncludeOptions(includeDetails = true) {
    if (!includeDetails) {
      return undefined;
    }

    return {
      course: {
        select: {
          id: true,
          code: true,
          name: true,
          credits: true
        }
      },
      section: {
        select: {
          id: true,
          capacity: true,
          currentEnrollment: true
        }
      },
      faculty: {
        select: {
          id: true,
          employeeId: true,
          user: {
            select: {
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      },
      room: {
        select: {
          id: true,
          building: true,
          roomNumber: true,
          capacity: true,
          type: true
        }
      },
      timeSlot: {
        select: {
          id: true,
          dayOfWeek: true,
          startTime: true,
          endTime: true,
          type: true
        }
      },
      semester: {
        select: {
          id: true,
          name: true,
          startDate: true,
          endDate: true
        }
      }
    };
  }

  private buildWhereClause(query: ScheduleQueryDto) {
    const where: any = {};

    if (query.semesterId) {
      where.semesterId = query.semesterId;
    }

    if (query.facultyId) {
      where.facultyId = query.facultyId;
    }

    if (query.courseId) {
      where.courseId = query.courseId;
    }

    if (query.roomId) {
      where.roomId = query.roomId;
    }

    if (query.status) {
      where.status = query.status as ScheduleStatus;
    }

    if (query.type) {
      where.type = query.type as ScheduleBlockType;
    }

    if (query.startDate || query.endDate) {
      where.AND = [];
      
      if (query.startDate) {
        where.AND.push({ startDate: { gte: new Date(query.startDate) } });
      }
      
      if (query.endDate) {
        where.AND.push({ endDate: { lte: new Date(query.endDate) } });
      }
    }

    return where;
  }

  private buildOrderBy(sortBy?: string, sortOrder: 'asc' | 'desc' = 'asc') {
    const orderBy: any[] = [];

    switch (sortBy) {
      case 'course':
        orderBy.push({ course: { code: sortOrder } });
        break;
      case 'faculty':
        orderBy.push({ faculty: { user: { firstName: sortOrder } } });
        break;
      case 'room':
        orderBy.push({ room: { building: sortOrder } }, { room: { roomNumber: sortOrder } });
        break;
      case 'time':
        orderBy.push({ timeSlot: { startTime: sortOrder } });
        break;
      default:
        orderBy.push({ createdAt: sortOrder });
    }

    return orderBy;
  }

  private hasSchedulingUpdates(updateDto: UpdateScheduleBlockDto): boolean {
    return !!(
      updateDto.facultyId ||
      updateDto.roomId ||
      updateDto.timeSlotId ||
      updateDto.startDate ||
      updateDto.endDate
    );
  }
}