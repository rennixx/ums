import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import { SessionType, AttendanceSession } from '@prisma/client';

export interface CreateAttendanceSessionDto {
  sectionId: string;
  attendancePolicyId?: string;
  sessionDate: Date;
  sessionType?: SessionType;
  startTime: Date;
  endTime: Date;
  location?: string;
  geofenceLatitude?: number;
  geofenceLongitude?: number;
  geofenceRadius?: number;
  notes?: string;
  createdBy: string;
}

export interface UpdateAttendanceSessionDto {
  sessionDate?: Date;
  sessionType?: SessionType;
  startTime?: Date;
  endTime?: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
  location?: string;
  geofenceLatitude?: number;
  geofenceLongitude?: number;
  geofenceRadius?: number;
  qrCode?: string;
  qrCodeGeneratedAt?: Date;
  qrCodeExpiresAt?: Date;
  isActive?: boolean;
  isCancelled?: boolean;
  cancellationReason?: string;
  notes?: string;
}

export interface SessionFilter {
  sectionId?: string;
  startDate?: Date;
  endDate?: Date;
  sessionType?: SessionType[];
  isActive?: boolean;
  isCancelled?: boolean;
}

@Injectable()
export class AttendanceSessionService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new attendance session
   */
  async createSession(data: CreateAttendanceSessionDto): Promise<AttendanceSession> {
    // Verify section exists
    const section = await this.prisma.section.findUnique({
      where: { id: data.sectionId },
      include: { 
        enrollments: true,
        attendancePolicy: true 
      }
    });

    if (!section) {
      throw new NotFoundException('Section not found');
    }

    // Use section's attendance policy if none specified
    let attendancePolicyId = data.attendancePolicyId;
    if (!attendancePolicyId) {
      if (section.attendancePolicy) {
        attendancePolicyId = section.attendancePolicy.id;
      } else {
        // Get default policy
        const defaultPolicy = await this.prisma.attendancePolicy.findFirst({
          where: { isDefault: true, isActive: true }
        });
        if (!defaultPolicy) {
          throw new BadRequestException('No attendance policy configured for section and no default policy found');
        }
        attendancePolicyId = defaultPolicy.id;
      }
    }

    // Verify policy exists
    const policy = await this.prisma.attendancePolicy.findUnique({
      where: { id: attendancePolicyId }
    });

    if (!policy || !policy.isActive) {
      throw new BadRequestException('Invalid or inactive attendance policy');
    }

    // Check for session conflicts (same date/time for section)
    const conflictingSession = await this.prisma.attendanceSession.findFirst({
      where: {
        sectionId: data.sectionId,
        sessionDate: data.sessionDate,
        isActive: true,
        isCancelled: false,
        OR: [
          {
            AND: [
              { startTime: { lte: data.endTime } },
              { endTime: { gte: data.startTime } }
            ]
          }
        ]
      }
    });

    if (conflictingSession) {
      throw new ConflictException('A session already exists for this section at the specified time');
    }

    // Generate QR code for the session
    const qrCode = this.generateQRCode();
    const qrExpiryMinutes = policy.qrCodeExpiryMinutes;
    const qrCodeGeneratedAt = new Date();
    const qrCodeExpiresAt = new Date(qrCodeGeneratedAt.getTime() + qrExpiryMinutes * 60 * 1000);

    const session = await this.prisma.attendanceSession.create({
      data: {
        sectionId: data.sectionId,
        attendancePolicyId,
        sessionDate: data.sessionDate,
        sessionType: data.sessionType || SessionType.REGULAR,
        startTime: data.startTime,
        endTime: data.endTime,
        location: data.location,
        geofenceLatitude: data.geofenceLatitude,
        geofenceLongitude: data.geofenceLongitude,
        geofenceRadius: data.geofenceRadius || policy.geofenceRadius,
        qrCode,
        qrCodeGeneratedAt,
        qrCodeExpiresAt,
        totalStudents: section.enrollments.length,
        createdBy: data.createdBy,
        notes: data.notes
      },
      include: {
        section: {
          include: {
            course: true,
            faculty: {
              include: {
                user: {
                  include: {
                    profile: true
                  }
                }
              }
            }
          }
        },
        attendancePolicy: true
      }
    });

    return session;
  }

  /**
   * Update attendance session
   */
  async updateSession(sessionId: string, data: UpdateAttendanceSessionDto): Promise<AttendanceSession> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    const updatedSession = await this.prisma.attendanceSession.update({
      where: { id: sessionId },
      data: {
        ...data,
        updatedAt: new Date()
      },
      include: {
        section: {
          include: {
            course: true,
            faculty: {
              include: {
                user: {
                  include: {
                    profile: true
                  }
                }
              }
            }
          }
        },
        attendancePolicy: true,
        attendanceRecords: {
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
        }
      }
    });

    return updatedSession;
  }

  /**
   * Start attendance session
   */
  async startSession(sessionId: string): Promise<AttendanceSession> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: { attendancePolicy: true }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    if (session.isCancelled) {
      throw new BadRequestException('Cannot start a cancelled session');
    }

    // Regenerate QR code if needed
    const now = new Date();
    let updateData: any = {
      actualStartTime: now,
      isActive: true
    };

    if (!session.qrCode || (session.qrCodeExpiresAt && session.qrCodeExpiresAt < now)) {
      const qrCode = this.generateQRCode();
      const qrExpiryMinutes = session.attendancePolicy.qrCodeExpiryMinutes;
      updateData = {
        ...updateData,
        qrCode,
        qrCodeGeneratedAt: now,
        qrCodeExpiresAt: new Date(now.getTime() + qrExpiryMinutes * 60 * 1000)
      };
    }

    return this.updateSession(sessionId, updateData);
  }

  /**
   * End attendance session
   */
  async endSession(sessionId: string): Promise<AttendanceSession> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    return this.updateSession(sessionId, {
      actualEndTime: new Date(),
      isActive: false
    });
  }

  /**
   * Cancel attendance session
   */
  async cancelSession(sessionId: string, reason: string): Promise<AttendanceSession> {
    return this.updateSession(sessionId, {
      isCancelled: true,
      cancellationReason: reason,
      isActive: false
    });
  }

  /**
   * Get attendance sessions with filtering
   */
  async getSessions(filter: SessionFilter, page = 1, limit = 50) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (filter.sectionId) {
      where.sectionId = filter.sectionId;
    }

    if (filter.startDate || filter.endDate) {
      where.sessionDate = {
        ...(filter.startDate && { gte: filter.startDate }),
        ...(filter.endDate && { lte: filter.endDate })
      };
    }

    if (filter.sessionType?.length) {
      where.sessionType = { in: filter.sessionType };
    }

    if (filter.isActive !== undefined) {
      where.isActive = filter.isActive;
    }

    if (filter.isCancelled !== undefined) {
      where.isCancelled = filter.isCancelled;
    }

    const [sessions, total] = await Promise.all([
      this.prisma.attendanceSession.findMany({
        where,
        include: {
          section: {
            include: {
              course: true,
              faculty: {
                include: {
                  user: {
                    include: {
                      profile: true
                    }
                  }
                }
              }
            }
          },
          attendancePolicy: true,
          _count: {
            select: {
              attendanceRecords: true
            }
          }
        },
        orderBy: [
          { sessionDate: 'desc' },
          { startTime: 'desc' }
        ],
        skip,
        take: limit
      }),
      this.prisma.attendanceSession.count({ where })
    ]);

    return {
      sessions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get session by ID
   */
  async getSessionById(sessionId: string): Promise<AttendanceSession> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: {
        section: {
          include: {
            course: true,
            faculty: {
              include: {
                user: {
                  include: {
                    profile: true
                  }
                }
              }
            },
            enrollments: {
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
            }
          }
        },
        attendancePolicy: true,
        attendanceRecords: {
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
        }
      }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    return session;
  }

  /**
   * Get session by QR code
   */
  async getSessionByQRCode(qrCode: string): Promise<AttendanceSession | null> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { qrCode },
      include: {
        section: {
          include: {
            course: true,
            enrollments: true
          }
        },
        attendancePolicy: true
      }
    });

    if (!session) {
      return null;
    }

    // Check if QR code is still valid
    const now = new Date();
    if (session.qrCodeExpiresAt && session.qrCodeExpiresAt < now) {
      return null;
    }

    if (!session.isActive || session.isCancelled) {
      return null;
    }

    return session;
  }

  /**
   * Regenerate QR code for session
   */
  async regenerateQRCode(sessionId: string): Promise<AttendanceSession> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: { attendancePolicy: true }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    const qrCode = this.generateQRCode();
    const now = new Date();
    const qrExpiryMinutes = session.attendancePolicy.qrCodeExpiryMinutes;
    const qrCodeExpiresAt = new Date(now.getTime() + qrExpiryMinutes * 60 * 1000);

    return this.updateSession(sessionId, {
      qrCode,
      qrCodeGeneratedAt: now,
      qrCodeExpiresAt
    });
  }

  /**
   * Get sessions for today
   */
  async getTodaySessions(sectionId?: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = {
      sessionDate: {
        gte: today,
        lt: tomorrow
      }
    };

    if (sectionId) {
      where.sectionId = sectionId;
    }

    return this.prisma.attendanceSession.findMany({
      where,
      include: {
        section: {
          include: {
            course: true,
            faculty: {
              include: {
                user: {
                  include: {
                    profile: true
                  }
                }
              }
            }
          }
        },
        attendancePolicy: true,
        _count: {
          select: {
            attendanceRecords: true
          }
        }
      },
      orderBy: { startTime: 'asc' }
    });
  }

  /**
   * Delete attendance session
   */
  async deleteSession(sessionId: string): Promise<void> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: {
        _count: {
          select: {
            attendanceRecords: true
          }
        }
      }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    if (session._count.attendanceRecords > 0) {
      throw new BadRequestException('Cannot delete session with attendance records');
    }

    await this.prisma.attendanceSession.delete({
      where: { id: sessionId }
    });
  }

  /**
   * Generate unique QR code for session
   */
  private generateQRCode(): string {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    return `ATT_${timestamp}_${randomString}`.toUpperCase();
  }

  /**
   * Get session attendance summary
   */
  async getSessionSummary(sessionId: string) {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: {
        section: {
          include: {
            enrollments: true
          }
        },
        attendanceRecords: true
      }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    const totalEnrolled = session.section.enrollments.length;
    const totalRecorded = session.attendanceRecords.length;
    const present = session.presentStudents;
    const late = session.lateStudents;
    const absent = session.absentStudents;
    const notRecorded = totalEnrolled - totalRecorded;

    return {
      sessionInfo: {
        id: session.id,
        date: session.sessionDate,
        startTime: session.startTime,
        endTime: session.endTime,
        isActive: session.isActive,
        isCancelled: session.isCancelled
      },
      statistics: {
        totalEnrolled,
        totalRecorded,
        present,
        late,
        absent,
        notRecorded,
        attendanceRate: session.attendanceRate || 0
      }
    };
  }
}