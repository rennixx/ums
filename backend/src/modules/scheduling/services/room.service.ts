import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { CreateRoomDto, UpdateRoomDto, ScheduleQueryDto } from '../dto/scheduling.dto';
import { DayOfWeek } from '@prisma/client';

@Injectable()
export class RoomService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoomDto) {
    // Check for duplicate room (same building + room number)
    const existing = await this.prisma.room.findFirst({
      where: {
        building: dto.building,
        roomNumber: dto.roomNumber
      }
    });

    if (existing) {
      throw new ConflictException(
        `Room ${dto.building}-${dto.roomNumber} already exists`
      );
    }

    return this.prisma.room.create({
      data: {
        building: dto.building,
        roomNumber: dto.roomNumber,
        name: dto.name,
        type: (dto.type as any) || 'CLASSROOM',
        capacity: dto.capacity,
        features: dto.features || {},
        equipment: dto.equipment || {},
        accessibility: dto.accessibility || {},
        description: dto.description,
        isActive: dto.isActive ?? true,
        bookingPolicy: dto.bookingPolicy || {},
        maintenanceNotes: dto.maintenanceNotes,
      },
      include: {
        _count: {
          select: {
            scheduleBlocks: true,
            bookings: true,
            maintenance: true
          }
        }
      }
    });
  }

  async findMany(query: ScheduleQueryDto = {}) {
    const where: any = {};

    // Building filter
    if (query.building) {
      where.building = { contains: query.building, mode: 'insensitive' };
    }

    // Room type filter
    if (query.roomType) {
      where.type = query.roomType;
    }

    // Capacity filter (minimum capacity)
    if (query.minCapacity) {
      where.capacity = { gte: parseInt(query.minCapacity.toString()) };
    }

    // Active status filter
    if (query.isActive !== undefined) {
      where.isActive = query.isActive;
    }

    // Available at specific time filter
    if (query.timeSlotId && query.semesterId) {
      where.AND = [
        {
          scheduleBlocks: {
            none: {
              timeSlotId: query.timeSlotId,
              semesterId: query.semesterId
            }
          }
        },
        {
          OR: [
            {
              roomAvailability: {
                none: {
                  timeSlotId: query.timeSlotId,
                  semesterId: query.semesterId,
                  isAvailable: false
                }
              }
            },
            {
              roomAvailability: {
                some: {
                  timeSlotId: query.timeSlotId,
                  semesterId: query.semesterId,
                  isAvailable: true
                }
              }
            }
          ]
        }
      ];
    }

    const rooms = await this.prisma.room.findMany({
      where,
      include: {
        scheduleBlocks: query.includeSchedule ? {
          where: query.semesterId ? { semesterId: query.semesterId } : {},
          include: {
            course: { select: { code: true, name: true } },
            section: { select: { sectionCode: true } },
            timeSlot: { select: { dayOfWeek: true, startTime: true, endTime: true } },
            semester: { select: { name: true, type: true } }
          }
        } : false,
        _count: {
          select: {
            scheduleBlocks: true,
            bookings: true,
            maintenance: true
          }
        }
      },
      orderBy: [
        { building: 'asc' },
        { roomNumber: 'asc' }
      ]
    });

    return rooms;
  }

  async findOne(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: {
        scheduleBlocks: {
          include: {
            course: { select: { code: true, name: true, creditHours: true } },
            section: { select: { sectionCode: true, capacity: true } },
            timeSlot: { 
              select: { 
                dayOfWeek: true, 
                startTime: true, 
                endTime: true, 
                duration: true 
              } 
            },
            semester: { select: { name: true, type: true, year: true } }
          }
        },
        roomAvailability: {
          include: {
            timeSlot: {
              select: { dayOfWeek: true, startTime: true, endTime: true }
            },
            semester: { select: { name: true, type: true } }
          }
        },
        bookings: {
          where: {
            status: { not: 'CANCELLED' }
          },
          include: {
            timeSlot: {
              select: { dayOfWeek: true, startTime: true, endTime: true }
            },
            semester: { select: { name: true, type: true } }
          }
        },
        maintenance: {
          where: {
            status: { not: 'COMPLETED' }
          },
          orderBy: { scheduledStart: 'asc' }
        },
        _count: {
          select: {
            scheduleBlocks: true,
            bookings: true,
            maintenance: true
          }
        }
      }
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }

    return room;
  }

  async update(id: string, dto: UpdateRoomDto) {
    const existingRoom = await this.prisma.room.findUnique({
      where: { id }
    });

    if (!existingRoom) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }

    // Check for duplicate if building or room number is being changed
    if (dto.building || dto.roomNumber) {
      const building = dto.building || existingRoom.building;
      const roomNumber = dto.roomNumber || existingRoom.roomNumber;

      const duplicate = await this.prisma.room.findFirst({
        where: {
          id: { not: id },
          building,
          roomNumber
        }
      });

      if (duplicate) {
        throw new ConflictException(
          `Room ${building}-${roomNumber} already exists`
        );
      }
    }

    return this.prisma.room.update({
      where: { id },
      data: {
        ...(dto.building && { building: dto.building }),
        ...(dto.roomNumber && { roomNumber: dto.roomNumber }),
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.type && { type: dto.type as any }),
        ...(dto.capacity && { capacity: dto.capacity }),
        ...(dto.features && { features: dto.features }),
        ...(dto.equipment && { equipment: dto.equipment }),
        ...(dto.accessibility && { accessibility: dto.accessibility }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.bookingPolicy && { bookingPolicy: dto.bookingPolicy }),
        ...(dto.maintenanceNotes !== undefined && { maintenanceNotes: dto.maintenanceNotes }),
      },
      include: {
        _count: {
          select: {
            scheduleBlocks: true,
            bookings: true,
            maintenance: true
          }
        }
      }
    });
  }

  async delete(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id },
      include: {
        _count: {
          select: { 
            scheduleBlocks: true,
            bookings: true 
          }
        }
      }
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${id} not found`);
    }

    if (room._count.scheduleBlocks > 0) {
      throw new ConflictException(
        `Cannot delete room - it has ${room._count.scheduleBlocks} associated schedule blocks`
      );
    }

    if (room._count.bookings > 0) {
      throw new ConflictException(
        `Cannot delete room - it has ${room._count.bookings} associated bookings`
      );
    }

    await this.prisma.room.delete({
      where: { id }
    });

    return { message: 'Room deleted successfully' };
  }

  // Advanced room operations
  async checkAvailability(roomId: string, timeSlotId: string, semesterId?: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        scheduleBlocks: {
          where: {
            timeSlotId,
            ...(semesterId && { semesterId })
          }
        },
        roomAvailability: {
          where: {
            timeSlotId,
            ...(semesterId && { 
              OR: [
                { semesterId },
                { semesterId: null }
              ]
            })
          }
        },
        bookings: {
          where: {
            timeSlotId,
            ...(semesterId && { semesterId }),
            status: { not: 'CANCELLED' }
          }
        },
        maintenance: {
          where: {
            status: { in: ['SCHEDULED', 'IN_PROGRESS'] },
            scheduledStart: { lte: new Date() },
            scheduledEnd: { gte: new Date() }
          }
        }
      }
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${roomId} not found`);
    }

    const isScheduled = room.scheduleBlocks.length > 0;
    const isBooked = room.bookings.length > 0;
    const isUnderMaintenance = room.maintenance.length > 0;
    const hasAvailabilityRestriction = room.roomAvailability.some(ra => !ra.isAvailable);

    return {
      room: {
        id: room.id,
        building: room.building,
        roomNumber: room.roomNumber,
        capacity: room.capacity,
        type: room.type
      },
      isAvailable: !isScheduled && !isBooked && !isUnderMaintenance && !hasAvailabilityRestriction,
      conflicts: {
        scheduled: isScheduled,
        booked: isBooked,
        maintenance: isUnderMaintenance,
        restricted: hasAvailabilityRestriction
      },
      details: {
        scheduleBlocks: room.scheduleBlocks.length,
        bookings: room.bookings.length,
        maintenanceIssues: room.maintenance.length
      }
    };
  }

  async getRoomsByBuilding(building: string) {
    return this.prisma.room.findMany({
      where: {
        building: { contains: building, mode: 'insensitive' },
        isActive: true
      },
      include: {
        _count: {
          select: { scheduleBlocks: true }
        }
      },
      orderBy: { roomNumber: 'asc' }
    });
  }

  async getRoomsByType(type: string) {
    return this.prisma.room.findMany({
      where: {
        type: type as any,
        isActive: true
      },
      include: {
        _count: {
          select: { scheduleBlocks: true }
        }
      },
      orderBy: [
        { building: 'asc' },
        { roomNumber: 'asc' }
      ]
    });
  }

  async getRoomsByCapacity(minCapacity: number, maxCapacity?: number) {
    const where: any = {
      capacity: { gte: minCapacity },
      isActive: true
    };

    if (maxCapacity) {
      where.capacity.lte = maxCapacity;
    }

    return this.prisma.room.findMany({
      where,
      include: {
        _count: {
          select: { scheduleBlocks: true }
        }
      },
      orderBy: { capacity: 'asc' }
    });
  }

  async getRoomUtilization(roomId: string, semesterId: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: {
        scheduleBlocks: {
          where: { semesterId },
          include: {
            timeSlot: { select: { duration: true } }
          }
        }
      }
    });

    if (!room) {
      throw new NotFoundException(`Room with ID ${roomId} not found`);
    }

    const totalScheduledMinutes = room.scheduleBlocks.reduce(
      (total, block) => total + block.timeSlot.duration,
      0
    );

    // Assuming 5 days a week, 8 hours a day = 2400 minutes per week
    const maxAvailableMinutes = 2400;
    const utilizationPercentage = (totalScheduledMinutes / maxAvailableMinutes) * 100;

    return {
      room: {
        id: room.id,
        building: room.building,
        roomNumber: room.roomNumber
      },
      utilization: {
        scheduledMinutes: totalScheduledMinutes,
        availableMinutes: maxAvailableMinutes,
        utilizationPercentage: Math.round(utilizationPercentage * 100) / 100,
        scheduleBlockCount: room.scheduleBlocks.length
      }
    };
  }
}