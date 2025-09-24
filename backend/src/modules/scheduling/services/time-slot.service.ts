import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { CreateTimeSlotDto, UpdateTimeSlotDto, ScheduleQueryDto } from '../dto/scheduling.dto';
import { DayOfWeek } from '@prisma/client';

@Injectable()
export class TimeSlotService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateTimeSlotDto) {
    // Check for overlapping time slots on the same day
    const overlapping = await (this.prisma as any).timeSlot.findFirst({
      where: {
        dayOfWeek: dto.dayOfWeek,
        OR: [
          {
            AND: [
              { startTime: { lte: dto.startTime } },
              { endTime: { gt: dto.startTime } }
            ]
          },
          {
            AND: [
              { startTime: { lt: dto.endTime } },
              { endTime: { gte: dto.endTime } }
            ]
          },
          {
            AND: [
              { startTime: { gte: dto.startTime } },
              { endTime: { lte: dto.endTime } }
            ]
          }
        ]
      }
    });

    if (overlapping) {
      throw new ConflictException(
        `Time slot conflicts with existing slot: ${overlapping.startTime}-${overlapping.endTime} on ${overlapping.dayOfWeek}`
      );
    }

    return (this.prisma as any).timeSlot.create({
      data: {
        dayOfWeek: dto.dayOfWeek,
        startTime: dto.startTime,
        endTime: dto.endTime,
        duration: dto.duration,
        type: dto.type || 'STANDARD',
        isActive: dto.isActive ?? true,
      },
      include: {
        _count: {
          select: {
            scheduleBlocks: true,
          }
        }
      }
    });
  }

  async findMany(query: ScheduleQueryDto = {}) {
    const where: any = {};

    // Add filters based on query
    if (query.semesterId) {
      where.scheduleBlocks = {
        some: { semesterId: query.semesterId }
      };
    }

    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    if (query.dayOfWeek) {
      where.dayOfWeek = query.dayOfWeek as DayOfWeek;
    }

    const timeSlots = await (this.prisma as any).timeSlot.findMany({
      where,
      include: {
        _count: {
          select: {
            scheduleBlocks: true,
          }
        }
      },
      orderBy: [
        { dayOfWeek: 'asc' },
        { startTime: 'asc' }
      ]
    });

    return timeSlots;
  }

  async findOne(id: string) {
    const timeSlot = await (this.prisma as any).timeSlot.findUnique({
      where: { id },
      include: {
        scheduleBlocks: {
          include: {
            course: { select: { code: true, name: true, creditHours: true } },
            section: { select: { sectionCode: true, capacity: true } },
            room: { select: { building: true, roomNumber: true, capacity: true, type: true } },
            semester: { select: { name: true, type: true, year: true } }
          }
        },
        _count: {
          select: {
            scheduleBlocks: true,
            facultyAvailability: true,
            roomAvailability: true
          }
        }
      }
    });

    if (!timeSlot) {
      throw new NotFoundException(`TimeSlot with ID ${id} not found`);
    }

    return timeSlot;
  }

  async update(id: string, dto: UpdateTimeSlotDto) {
    const existingTimeSlot = await (this.prisma as any).timeSlot.findUnique({
      where: { id }
    });

    if (!existingTimeSlot) {
      throw new NotFoundException(`TimeSlot with ID ${id} not found`);
    }

    return (this.prisma as any).timeSlot.update({
      where: { id },
      data: {
        ...(dto.dayOfWeek && { dayOfWeek: dto.dayOfWeek }),
        ...(dto.startTime && { startTime: dto.startTime }),
        ...(dto.endTime && { endTime: dto.endTime }),
        ...(dto.duration && { duration: dto.duration }),
        ...(dto.type && { type: dto.type }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      include: {
        _count: {
          select: {
            scheduleBlocks: true,
          }
        }
      }
    });
  }

  async delete(id: string) {
    const timeSlot = await (this.prisma as any).timeSlot.findUnique({
      where: { id },
      include: {
        _count: {
          select: { scheduleBlocks: true }
        }
      }
    });

    if (!timeSlot) {
      throw new NotFoundException(`TimeSlot with ID ${id} not found`);
    }

    if (timeSlot._count.scheduleBlocks > 0) {
      throw new ConflictException(
        `Cannot delete time slot - it has ${timeSlot._count.scheduleBlocks} associated schedule blocks`
      );
    }

    await (this.prisma as any).timeSlot.delete({
      where: { id }
    });

    return { message: 'TimeSlot deleted successfully' };
  }

  // Additional utility methods
  async getTimeSlotsByDay(dayOfWeek: DayOfWeek, isActive = true) {
    return (this.prisma as any).timeSlot.findMany({
      where: {
        dayOfWeek,
        ...(isActive !== undefined && { isActive })
      },
      include: {
        _count: {
          select: { scheduleBlocks: true }
        }
      },
      orderBy: { startTime: 'asc' }
    });
  }
}