import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { AttendanceStatus, CheckInMethod } from '@prisma/client';

export interface RecordAttendanceDto {
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  checkInMethod: CheckInMethod;
  location?: string;
  latitude?: number;
  longitude?: number;
  deviceInfo?: any;
  ipAddress?: string;
  notes?: string;
}

export interface BulkAttendanceDto {
  sessionId: string;
  records: Array<{
    studentId: string;
    status: AttendanceStatus;
    notes?: string;
  }>;
  recordedBy: string;
}

export interface AttendanceFilter {
  sectionId?: string;
  studentId?: string;
  startDate?: Date;
  endDate?: Date;
  status?: AttendanceStatus[];
  checkInMethod?: CheckInMethod[];
}

export interface AttendanceSummary {
  totalSessions: number;
  attendedSessions: number;
  lateArrivals: number;
  excusedAbsences: number;
  unexcusedAbsences: number;
  attendanceRate: number;
  lateRate: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
}

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  /**
   * Record attendance for a student in a session
   */
  async recordAttendance(data: RecordAttendanceDto) {
    // Check if session exists and is active
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: data.sessionId },
      include: {
        attendancePolicy: true
      }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    if (session.endTime && new Date() > session.endTime) {
      throw new BadRequestException('Attendance session has ended');
    }

    // Check if student is enrolled in the section
    const enrollment = await this.prisma.enrollment.findFirst({
      where: {
        studentId: data.studentId,
        sectionId: session.sectionId,
        status: 'ENROLLED'
      }
    });

    if (!enrollment) {
      throw new BadRequestException('Student is not enrolled in this section');
    }

    // Check for existing record
    const existingRecord = await this.prisma.attendanceRecord.findFirst({
      where: {
        sessionId: data.sessionId,
        studentId: data.studentId
      }
    });

    // Determine if student is late
    const isLate = session.startTime && new Date() > new Date(session.startTime.getTime() + (session.attendancePolicy?.gracePeriodMinutes || 15) * 60000);

    const attendanceData = {
      sessionId: data.sessionId,
      studentId: data.studentId,
      status: isLate && data.status === 'PRESENT' ? 'LATE' : data.status,
      checkInMethod: data.checkInMethod,
      checkInTime: new Date(),
      location: data.location,
      latitude: data.latitude,
      longitude: data.longitude,
      deviceInfo: data.deviceInfo,
      ipAddress: data.ipAddress,
      notes: data.notes,
      recordedBy: data.studentId
    };

    let record;
    
    if (existingRecord) {
      record = await this.prisma.attendanceRecord.update({
        where: { id: existingRecord.id },
        data: attendanceData
      });
    } else {
      record = await this.prisma.attendanceRecord.create({
        data: attendanceData
      });
    }

    // Update session statistics
    await this.updateSessionStatistics(data.sessionId);

    return record;
  }

  /**
   * Record bulk attendance for multiple students
   */
  async recordBulkAttendance(data: BulkAttendanceDto) {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: data.sessionId }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    const records = [];
    
    for (const recordData of data.records) {
      try {
        const record = await this.recordAttendance({
          sessionId: data.sessionId,
          studentId: recordData.studentId,
          status: recordData.status,
          checkInMethod: 'MANUAL',
          notes: recordData.notes
        });
        records.push(record);
      } catch (error) {
        console.error(`Failed to record attendance for student ${recordData.studentId}:`, error);
      }
    }

    return records;
  }

  /**
   * Get attendance record by ID
   */
  async getAttendanceRecord(id: string) {
    const record = await this.prisma.attendanceRecord.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            user: {
              select: {
                email: true,
                profile: {
                  select: {
                    firstName: true,
                    lastName: true
                  }
                }
              }
            }
          }
        },
        session: {
          include: {
            section: {
              select: {
                id: true,
                sectionCode: true,
                course: {
                  select: {
                    code: true,
                    name: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!record) {
      throw new NotFoundException('Attendance record not found');
    }

    return record;
  }

  /**
   * Get attendance records with filtering
   */
  async getAttendanceRecords(filter: AttendanceFilter) {
    const where: any = {};

    if (filter.sectionId) {
      where.session = {
        sectionId: filter.sectionId
      };
    }

    if (filter.studentId) {
      where.studentId = filter.studentId;
    }

    if (filter.startDate || filter.endDate) {
      where.session = {
        ...where.session,
        sessionDate: {}
      };
      
      if (filter.startDate) {
        where.session.sessionDate.gte = filter.startDate;
      }
      
      if (filter.endDate) {
        where.session.sessionDate.lte = filter.endDate;
      }
    }

    if (filter.status?.length) {
      where.status = {
        in: filter.status
      };
    }

    if (filter.checkInMethod?.length) {
      where.checkInMethod = {
        in: filter.checkInMethod
      };
    }

    return this.prisma.attendanceRecord.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            user: {
              select: {
                email: true,
                profile: {
                  select: {
                    firstName: true,
                    lastName: true
                  }
                }
              }
            }
          }
        },
        session: {
          include: {
            section: {
              select: {
                id: true,
                sectionCode: true,
                course: {
                  select: {
                    code: true,
                    name: true
                  }
                }
              }
            }
          }
        }
      },
      orderBy: {
        checkInTime: 'desc'
      }
    });
  }

  /**
   * Get attendance summary for a student or section
   */
  async getAttendanceSummary(filter: { studentId?: string; sectionId?: string; semesterId?: string }): Promise<AttendanceSummary> {
    const where: any = {};

    if (filter.studentId) {
      where.studentId = filter.studentId;
    }

    if (filter.sectionId) {
      where.session = {
        sectionId: filter.sectionId
      };
    }

    if (filter.semesterId) {
      where.session = {
        ...where.session,
        section: {
          semesterId: filter.semesterId
        }
      };
    }

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: {
        session: true
      }
    });

    const sessionWhere: any = {};
    
    if (filter.sectionId) {
      sessionWhere.sectionId = filter.sectionId;
    }
    
    if (filter.semesterId) {
      sessionWhere.section = {
        semesterId: filter.semesterId
      };
    }

    const sessions = await this.prisma.attendanceSession.findMany({
      where: sessionWhere,
      include: {
        section: true
      }
    });

    const totalSessions = sessions.length;
    const attendedSessions = records.filter(r => r.status === 'PRESENT').length;
    const lateArrivals = records.filter(r => r.status === 'LATE').length;
    const excusedAbsences = records.filter(r => r.status === 'EXCUSED').length;
    const unexcusedAbsences = records.filter(r => r.status === 'ABSENT').length;

    const attendanceRate = totalSessions > 0 ? (attendedSessions + lateArrivals) / totalSessions : 0;
    const lateRate = attendedSessions > 0 ? lateArrivals / (attendedSessions + lateArrivals) : 0;

    return {
      totalSessions,
      attendedSessions,
      lateArrivals,
      excusedAbsences,
      unexcusedAbsences,
      attendanceRate: Math.round(attendanceRate * 100) / 100,
      lateRate: Math.round(lateRate * 100) / 100,
      presentCount: attendedSessions,
      absentCount: unexcusedAbsences,
      lateCount: lateArrivals,
      excusedCount: excusedAbsences
    };
  }

  /**
   * Update session statistics
   */
  async updateSessionStatistics(sessionId: string) {
    const records = await this.prisma.attendanceRecord.findMany({
      where: { sessionId }
    });

    const totalRecords = records.length;
    const presentCount = records.filter(r => r.status === 'PRESENT').length;
    const lateCount = records.filter(r => r.status === 'LATE').length;
    const absentCount = records.filter(r => r.status === 'ABSENT').length;
    const excusedCount = records.filter(r => r.status === 'EXCUSED').length;

    const attendanceRate = totalRecords > 0 ? (presentCount + lateCount) / totalRecords : 0;

    await this.prisma.attendanceSession.update({
      where: { id: sessionId },
      data: {
        presentStudents: presentCount,
        lateStudents: lateCount,
        absentStudents: absentCount,
        attendanceRate
      }
    });
  }

  /**
   * Delete attendance record
   */
  async deleteAttendanceRecord(id: string) {
    const record = await this.prisma.attendanceRecord.findUnique({
      where: { id }
    });

    if (!record) {
      throw new NotFoundException('Attendance record not found');
    }

    await this.prisma.attendanceRecord.delete({
      where: { id }
    });

    // Update session statistics
    await this.updateSessionStatistics(record.sessionId);

    return { message: 'Attendance record deleted successfully' };
  }

  /**
   * Update attendance record
   */
  async updateAttendanceRecord(id: string, data: Partial<RecordAttendanceDto>) {
    const record = await this.prisma.attendanceRecord.findUnique({
      where: { id }
    });

    if (!record) {
      throw new NotFoundException('Attendance record not found');
    }

    const updatedRecord = await this.prisma.attendanceRecord.update({
      where: { id },
      data: {
        status: data.status,
        checkInMethod: data.checkInMethod,
        location: data.location,
        latitude: data.latitude,
        longitude: data.longitude,
        deviceInfo: data.deviceInfo,
        ipAddress: data.ipAddress,
        notes: data.notes
      }
    });

    // Update session statistics
    await this.updateSessionStatistics(record.sessionId);

    return updatedRecord;
  }
}