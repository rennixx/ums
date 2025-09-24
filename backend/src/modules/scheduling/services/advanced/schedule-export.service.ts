import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../../config/prisma.service';

export interface ExportOptions {
  semesterId: string;
  format: 'PDF' | 'EXCEL' | 'CSV';
  includeConflicts?: boolean;
  groupBy?: 'FACULTY' | 'ROOM' | 'TIME' | 'COURSE';
  dateRange?: {
    startDate: Date;
    endDate: Date;
  };
}

export interface ScheduleExportData {
  id: string;
  title: string;
  course: {
    code: string;
    name: string;
  };
  section: {
    sectionCode: string;
    capacity: number;
  };
  faculty: {
    name: string;
    email: string;
  };
  room: {
    building: string;
    roomNumber: string;
    capacity: number;
  };
  timeSlot: {
    dayOfWeek: string;
    startTime: string;
    endTime: string;
  };
  status: string;
  conflicts?: Array<{
    type: string;
    severity: string;
    description: string;
  }>;
}

@Injectable()
export class ScheduleExportService {
  private readonly logger = new Logger(ScheduleExportService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getScheduleDataForExport(options: ExportOptions): Promise<ScheduleExportData[]> {
    try {
      this.logger.log(`Preparing schedule data for export - semester ${options.semesterId}, format ${options.format}`);

      // Get schedule data
      const scheduleData = await this.getScheduleData(options);

      this.logger.log(`Successfully prepared ${scheduleData.length} schedule items for export`);
      return scheduleData;
    } catch (error) {
      this.logger.error(`Error preparing schedule data for export: ${error.message}`, error.stack);
      throw error;
    }
  }

  async generateCSVContent(options: ExportOptions): Promise<string> {
    const data = await this.getScheduleData(options);
    
    const headers = [
      'Course Code',
      'Course Name',
      'Section',
      'Faculty',
      'Faculty Email',
      'Room',
      'Room Capacity',
      'Day',
      'Start Time',
      'End Time',
      'Status'
    ];

    let csvContent = headers.join(',') + '\n';

    data.forEach(item => {
      const row = [
        item.course.code,
        `"${item.course.name.replace(/"/g, '""')}"`, // Escape quotes
        item.section.sectionCode,
        `"${item.faculty.name.replace(/"/g, '""')}"`,
        item.faculty.email,
        `"${item.room.building} ${item.room.roomNumber}"`,
        item.room.capacity.toString(),
        item.timeSlot.dayOfWeek,
        item.timeSlot.startTime,
        item.timeSlot.endTime,
        item.status
      ];
      csvContent += row.join(',') + '\n';
    });

    return csvContent;
  }

  private async getScheduleData(options: ExportOptions): Promise<ScheduleExportData[]> {
    const where: any = {
      semesterId: options.semesterId,
      status: { not: 'CANCELLED' }
    };

    if (options.dateRange) {
      where.createdAt = {
        gte: options.dateRange.startDate,
        lte: options.dateRange.endDate
      };
    }

    const scheduleBlocks = await this.prisma.scheduleBlock.findMany({
      where,
      include: {
        course: { select: { code: true, name: true } },
        section: { select: { sectionCode: true, capacity: true } },
        faculty: {
          select: {
            user: {
              select: {
                email: true,
                profile: {
                  select: { firstName: true, lastName: true }
                }
              }
            }
          }
        },
        room: { select: { building: true, roomNumber: true, capacity: true } },
        timeSlot: { select: { dayOfWeek: true, startTime: true, endTime: true } }
      },
      orderBy: [
        { timeSlot: { dayOfWeek: 'asc' } },
        { timeSlot: { startTime: 'asc' } },
        { room: { building: 'asc' } },
        { room: { roomNumber: 'asc' } }
      ]
    });

    // Transform data
    const transformedData: ScheduleExportData[] = scheduleBlocks.map(block => ({
      id: block.id,
      title: block.title,
      course: block.course,
      section: block.section,
      faculty: {
        name: `${block.faculty?.user?.profile?.firstName || ''} ${block.faculty?.user?.profile?.lastName || ''}`.trim(),
        email: block.faculty?.user?.email || ''
      },
      room: block.room,
      timeSlot: block.timeSlot,
      status: block.status,
      conflicts: options.includeConflicts ? [] : undefined // Will be populated if needed
    }));

    // Group data if requested
    if (options.groupBy) {
      return this.groupScheduleData(transformedData, options.groupBy);
    }

    return transformedData;
  }

  private groupScheduleData(data: ScheduleExportData[], groupBy: string): ScheduleExportData[] {
    // Sort data based on groupBy criteria
    switch (groupBy) {
      case 'FACULTY':
        return data.sort((a, b) => a.faculty.name.localeCompare(b.faculty.name));
      case 'ROOM':
        return data.sort((a, b) => {
          const roomA = `${a.room.building} ${a.room.roomNumber}`;
          const roomB = `${b.room.building} ${b.room.roomNumber}`;
          return roomA.localeCompare(roomB);
        });
      case 'TIME':
        return data.sort((a, b) => {
          const dayOrder = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
          const dayDiff = dayOrder.indexOf(a.timeSlot.dayOfWeek) - dayOrder.indexOf(b.timeSlot.dayOfWeek);
          if (dayDiff !== 0) return dayDiff;
          return a.timeSlot.startTime.localeCompare(b.timeSlot.startTime);
        });
      case 'COURSE':
        return data.sort((a, b) => a.course.code.localeCompare(b.course.code));
      default:
        return data;
    }
  }

  async getExportSummary(semesterId: string): Promise<any> {
    const scheduleBlocks = await this.prisma.scheduleBlock.findMany({
      where: {
        semesterId,
        status: { not: 'CANCELLED' }
      },
      include: {
        course: { select: { code: true } },
        faculty: { select: { id: true } },
        room: { select: { id: true } }
      }
    });

    const summary = {
      totalClasses: scheduleBlocks.length,
      uniqueCourses: new Set(scheduleBlocks.map(b => b.course.code)).size,
      uniqueFaculty: new Set(scheduleBlocks.map(b => b.facultyId)).size,
      uniqueRooms: new Set(scheduleBlocks.map(b => b.roomId)).size,
      statusBreakdown: scheduleBlocks.reduce((acc, block) => {
        acc[block.status] = (acc[block.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };

    return summary;
  }
}