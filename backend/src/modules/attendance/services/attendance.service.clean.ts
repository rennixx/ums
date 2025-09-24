import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { AttendanceStatus, CheckInMethod, AttendanceRecord } from '@prisma/client';

export interface RecordAttendanceDto {
  studentId: string;
  sessionId: string;
  status: AttendanceStatus;
  checkInMethod: CheckInMethod;
  checkInTime?: Date;
  location?: string;
  notes?: string;
  recordedBy?: string;
}

export interface AttendanceFilter {
  studentId?: string;
  sessionId?: string;
  sectionId?: string;
  status?: AttendanceStatus;
  checkInMethod?: CheckInMethod;
  startDate?: Date;
  endDate?: Date;
}

export interface AttendanceSummary {
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendanceRate: number;
}

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  /**
   * Record attendance for a student
   */
  async recordAttendance(data: RecordAttendanceDto): Promise<AttendanceRecord> {
    // Validate session exists
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: data.sessionId },
      include: {
        section: true
      }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    // Check if attendance already recorded for this student in this session
    const existingRecord = await this.prisma.attendanceRecord.findFirst({
      where: {
        studentId: data.studentId,
        sessionId: data.sessionId
      }
    });

    if (existingRecord) {
      throw new ConflictException('Attendance already recorded for this student in this session');
    }

    // Validate student is enrolled in the section
    const enrollment = await this.prisma.enrollment.findFirst({
      where: {
        studentId: data.studentId,
        sectionId: session.sectionId
      }
    });

    if (!enrollment) {
      throw new BadRequestException('Student is not enrolled in this section');
    }

    // Determine check-in time and status based on session timing
    const checkInTime = data.checkInTime || new Date();
    let finalStatus = data.status;

    // Auto-determine status based on timing if not provided
    if (!data.status || data.status === 'PRESENT') {
      const minutesLate = Math.floor((checkInTime.getTime() - session.startTime.getTime()) / (1000 * 60));
      
      if (minutesLate > 15) {
        finalStatus = 'LATE';
      } else {
        finalStatus = 'PRESENT';
      }
    }

    // Create attendance record
    const attendanceRecord = await this.prisma.attendanceRecord.create({
      data: {
        studentId: data.studentId,
        sessionId: data.sessionId,
        status: finalStatus,
        checkInMethod: data.checkInMethod,
        checkInTime,
        location: data.location || '',
        notes: data.notes || '',
        recordedBy: data.recordedBy || 'SYSTEM'
      },
      include: {
        student: {
          include: {
            user: {
              include: {
                profile: true
              }
            }
          }
        },
        session: {
          include: {
            section: {
              include: {
                course: true
              }
            }
          }
        }
      }
    });

    return attendanceRecord;
  }

  /**
   * Get single attendance record
   */
  async getAttendanceRecord(id: string) {
    return this.prisma.attendanceRecord.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: {
              include: {
                profile: true
              }
            }
          }
        },
        session: {
          include: {
            section: {
              include: {
                course: true
              }
            }
          }
        }
      }
    });
  }

  /**
   * Get attendance records with filters
   */
  async getAttendanceRecords(filter: AttendanceFilter, page = 1, limit = 50) {
    const where: any = {};

    if (filter.studentId) where.studentId = filter.studentId;
    if (filter.sessionId) where.sessionId = filter.sessionId;
    if (filter.status) where.status = filter.status;
    if (filter.checkInMethod) where.checkInMethod = filter.checkInMethod;

    if (filter.sectionId) {
      where.session = { sectionId: filter.sectionId };
    }

    if (filter.startDate || filter.endDate) {
      where.checkInTime = {
        ...(filter.startDate && { gte: filter.startDate }),
        ...(filter.endDate && { lte: filter.endDate })
      };
    }

    const [records, total] = await Promise.all([
      this.prisma.attendanceRecord.findMany({
        where,
        include: {
          student: {
            include: {
              user: {
                include: {
                  profile: true
                }
              }
            }
          },
          session: {
            include: {
              section: {
                include: {
                  course: true
                }
              }
            }
          }
        },
        orderBy: { checkInTime: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      this.prisma.attendanceRecord.count({ where })
    ]);

    return {
      records,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      }
    };
  }

  /**
   * Get attendance summary for student
   */
  async getAttendanceSummary(studentId: string, sectionId?: string): Promise<AttendanceSummary> {
    const where: any = { studentId };
    if (sectionId) {
      where.session = { sectionId };
    }

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: { session: true }
    });

    const totalSessions = records.length;
    const presentCount = records.filter(r => r.status === 'PRESENT').length;
    const absentCount = records.filter(r => r.status === 'ABSENT').length;
    const lateCount = records.filter(r => r.status === 'LATE').length;
    const excusedCount = records.filter(r => r.status === 'EXCUSED').length;

    return {
      totalSessions,
      presentCount,
      absentCount,
      lateCount,
      excusedCount,
      attendanceRate: totalSessions > 0 ? (presentCount / totalSessions) * 100 : 0
    };
  }

  /**
   * Update attendance record
   */
  async updateAttendance(
    recordId: string,
    status: AttendanceStatus,
    notes?: string,
    updatedBy?: string
  ): Promise<AttendanceRecord> {
    const record = await this.prisma.attendanceRecord.findUnique({
      where: { id: recordId },
      include: { session: true }
    });

    if (!record) {
      throw new NotFoundException('Attendance record not found');
    }

    const updatedRecord = await this.prisma.attendanceRecord.update({
      where: { id: recordId },
      data: {
        status,
        notes: notes || record.notes,
        updatedAt: new Date()
      },
      include: {
        student: {
          include: {
            user: {
              include: {
                profile: true
              }
            }
          }
        },
        session: {
          include: {
            section: {
              include: {
                course: true
              }
            }
          }
        }
      }
    });

    return updatedRecord;
  }

  /**
   * Mark students as absent who didn't check in
   */
  async markAbsentees(sessionId: string): Promise<AttendanceRecord[]> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: {
        section: {
          include: {
            enrollments: {
              include: {
                student: true
              }
            }
          }
        }
      }
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    // Get students who haven't checked in
    const enrolledStudents = session.section.enrollments.map(e => e.student.id);
    const checkedInStudents = await this.prisma.attendanceRecord.findMany({
      where: { sessionId },
      select: { studentId: true }
    });

    const checkedInStudentIds = checkedInStudents.map(r => r.studentId);
    const absentStudentIds = enrolledStudents.filter(id => !checkedInStudentIds.includes(id));

    // Create absent records
    const absentRecords = await Promise.all(
      absentStudentIds.map(studentId =>
        this.prisma.attendanceRecord.create({
          data: {
            studentId,
            sessionId,
            status: 'ABSENT',
            checkInMethod: 'MANUAL',
            checkInTime: new Date(),
            location: '',
            notes: 'Auto-marked absent',
            recordedBy: 'SYSTEM'
          },
          include: {
            student: {
              include: {
                user: {
                  include: {
                    profile: true
                  }
                }
              }
            }
          }
        })
      )
    );

    return absentRecords;
  }

  /**
   * Delete attendance record
   */
  async deleteRecord(recordId: string): Promise<void> {
    const record = await this.prisma.attendanceRecord.findUnique({
      where: { id: recordId }
    });

    if (!record) {
      throw new NotFoundException('Attendance record not found');
    }

    await this.prisma.attendanceRecord.delete({
      where: { id: recordId }
    });
  }

  /**
   * Get attendance trends for analytics
   */
  async getAttendanceTrends(sectionId?: string, startDate?: Date, endDate?: Date) {
    const where: any = {};
    
    if (sectionId) {
      where.session = { sectionId };
    }
    
    if (startDate || endDate) {
      where.checkInTime = {
        ...(startDate && { gte: startDate }),
        ...(endDate && { lte: endDate })
      };
    }

    const records = await this.prisma.attendanceRecord.findMany({
      where,
      include: {
        session: {
          include: {
            section: {
              include: {
                course: true
              }
            }
          }
        }
      },
      orderBy: { checkInTime: 'asc' }
    });

    // Group by date
    const trendData = records.reduce((acc, record) => {
      const date = record.checkInTime.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = { total: 0, present: 0, absent: 0, late: 0, excused: 0 };
      }
      acc[date].total++;
      acc[date][record.status.toLowerCase()]++;
      return acc;
    }, {} as Record<string, any>);

    return Object.entries(trendData).map(([date, data]) => ({
      date,
      ...data,
      attendanceRate: data.total > 0 ? (data.present / data.total) * 100 : 0
    }));
  }
}