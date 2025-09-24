import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';
import * as crypto from 'crypto';

export interface QRCodeValidationResult {
  isValid: boolean;
  session?: any;
  reason?: string;
  studentEligible?: boolean;
}

export interface QRScanDto {
  qrCode: string;
  studentId: string;
  latitude?: number;
  longitude?: number;
  deviceInfo?: any;
  ipAddress?: string;
  location?: string;
}

export interface QRCodeGenerationOptions {
  sessionId: string;
  expiryMinutes?: number;
  includeTimestamp?: boolean;
  includeSecurity?: boolean;
}

@Injectable()
export class QRCodeService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generate a secure QR code for an attendance session
   */
  async generateQRCode(sessionId: string, options?: Partial<QRCodeGenerationOptions>): Promise<string> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: { attendancePolicy: true }
    });

    if (!session) {
      throw new NotFoundException('Attendance session not found');
    }

    const timestamp = Date.now();
    const random = crypto.randomBytes(8).toString('hex');
    const sessionHash = this.createSessionHash(sessionId, timestamp);
    
    // Create secure QR code with embedded verification
    const qrCode = `ATT_${timestamp}_${sessionHash}_${random}`.toUpperCase();

    // Update session with new QR code
    const expiryMinutes = options?.expiryMinutes || session.attendancePolicy.qrCodeExpiryMinutes;
    const expiresAt = new Date(timestamp + expiryMinutes * 60 * 1000);

    await this.prisma.attendanceSession.update({
      where: { id: sessionId },
      data: {
        qrCode,
        qrCodeGeneratedAt: new Date(timestamp),
        qrCodeExpiresAt: expiresAt
      }
    });

    return qrCode;
  }

  /**
   * Validate QR code and check eligibility
   */
  async validateQRCode(qrCode: string, studentId?: string): Promise<QRCodeValidationResult> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { qrCode },
      include: {
        section: {
          include: {
            enrollments: {
              where: studentId ? { studentId } : undefined
            },
            course: true
          }
        },
        attendancePolicy: true,
        attendanceRecords: studentId ? {
          where: { studentId }
        } : undefined
      }
    });

    if (!session) {
      return {
        isValid: false,
        reason: 'Invalid QR code'
      };
    }

    // Check if session is active
    if (!session.isActive) {
      return {
        isValid: false,
        reason: 'Session is not active'
      };
    }

    // Check if session is cancelled
    if (session.isCancelled) {
      return {
        isValid: false,
        reason: 'Session has been cancelled'
      };
    }

    // Check QR code expiry
    const now = new Date();
    if (session.qrCodeExpiresAt && session.qrCodeExpiresAt < now) {
      return {
        isValid: false,
        reason: 'QR code has expired'
      };
    }

    // Check if within session time window
    const sessionStart = session.startTime;
    const sessionEnd = session.endTime;
    const gracePeriod = session.attendancePolicy.gracePeriodMinutes;
    const allowedStart = new Date(sessionStart.getTime() - gracePeriod * 60 * 1000);
    const allowedEnd = new Date(sessionEnd.getTime() + gracePeriod * 60 * 1000);

    if (now < allowedStart || now > allowedEnd) {
      return {
        isValid: false,
        reason: 'Outside allowed attendance window'
      };
    }

    let studentEligible = true;
    let studentEnrolled = false;

    // Check student eligibility if studentId provided
    if (studentId) {
      studentEnrolled = session.section.enrollments.length > 0;
      
      if (!studentEnrolled) {
        studentEligible = false;
        return {
          isValid: true,
          session,
          studentEligible: false,
          reason: 'Student not enrolled in this section'
        };
      }

      // Check if attendance already recorded
      if (session.attendanceRecords && session.attendanceRecords.length > 0) {
        return {
          isValid: true,
          session,
          studentEligible: false,
          reason: 'Attendance already recorded for this session'
        };
      }
    }

    return {
      isValid: true,
      session,
      studentEligible
    };
  }

  /**
   * Process QR code scan
   */
  async processQRScan(scanData: QRScanDto) {
    // Log the scan attempt
    const scanLog = await this.prisma.qRCodeScan.create({
      data: {
        sessionId: '', // Will be updated after validation
        qrCode: scanData.qrCode,
        studentId: scanData.studentId,
        scanTime: new Date(),
        isValid: false, // Will be updated after validation
        deviceInfo: scanData.deviceInfo,
        ipAddress: scanData.ipAddress,
        location: scanData.location,
        latitude: scanData.latitude,
        longitude: scanData.longitude
      }
    });

    try {
      // Validate QR code
      const validation = await this.validateQRCode(scanData.qrCode, scanData.studentId);

      // Update scan log with validation result
      await this.prisma.qRCodeScan.update({
        where: { id: scanLog.id },
        data: {
          sessionId: validation.session?.id,
          isValid: validation.isValid && validation.studentEligible,
          failureReason: validation.isValid && validation.studentEligible ? null : validation.reason
        }
      });

      if (!validation.isValid) {
        return {
          success: false,
          message: validation.reason,
          scanId: scanLog.id
        };
      }

      if (!validation.studentEligible) {
        return {
          success: false,
          message: validation.reason,
          scanId: scanLog.id
        };
      }

      // Process successful scan - record attendance
      const attendanceService = new (await import('./attendance.service')).AttendanceService(this.prisma);
      
      const attendanceRecord = await attendanceService.recordAttendance({
        sessionId: validation.session.id,
        studentId: scanData.studentId,
        status: 'PRESENT' as any,
        checkInMethod: 'QR_CODE' as any,
        location: scanData.location,
        latitude: scanData.latitude,
        longitude: scanData.longitude,
        deviceInfo: scanData.deviceInfo,
        ipAddress: scanData.ipAddress
      });

      return {
        success: true,
        message: 'Attendance recorded successfully',
        attendanceRecord,
        scanId: scanLog.id,
        session: validation.session
      };

    } catch (error) {
      // Update scan log with error
      await this.prisma.qRCodeScan.update({
        where: { id: scanLog.id },
        data: {
          isValid: false,
          failureReason: error.message
        }
      });

      throw error;
    }
  }

  /**
   * Get QR code scan history for a session
   */
  async getSessionScanHistory(sessionId: string, page = 1, limit = 50) {
    const skip = (page - 1) * limit;

    const [scans, total] = await Promise.all([
      this.prisma.qRCodeScan.findMany({
        where: { sessionId },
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
        },
        orderBy: { scanTime: 'desc' },
        skip,
        take: limit
      }),
      this.prisma.qRCodeScan.count({ where: { sessionId } })
    ]);

    return {
      scans,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get QR code scan statistics for a session
   */
  async getSessionScanStats(sessionId: string) {
    const scans = await this.prisma.qRCodeScan.findMany({
      where: { sessionId },
      include: {
        student: true
      }
    });

    const totalScans = scans.length;
    const validScans = scans.filter(scan => scan.isValid).length;
    const invalidScans = totalScans - validScans;
    const uniqueStudents = new Set(scans.map(scan => scan.studentId)).size;
    const successRate = totalScans > 0 ? (validScans / totalScans) * 100 : 0;

    // Group by failure reason
    const failureReasons = scans
      .filter(scan => !scan.isValid && scan.failureReason)
      .reduce((acc, scan) => {
        acc[scan.failureReason!] = (acc[scan.failureReason!] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

    return {
      totalScans,
      validScans,
      invalidScans,
      uniqueStudents,
      successRate: Math.round(successRate * 100) / 100,
      failureReasons
    };
  }

  /**
   * Generate QR code data with embedded session info
   */
  async generateQRCodeData(sessionId: string): Promise<string> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: {
        section: {
          include: {
            course: true
          }
        },
        attendancePolicy: true
      }
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const qrCode = await this.generateQRCode(sessionId);
    
    // Create QR code payload with session metadata
    const qrData = {
      code: qrCode,
      sessionId: session.id,
      sectionId: session.sectionId,
      courseCode: session.section.course.code,
      courseName: session.section.course.name,
      sessionDate: session.sessionDate.toISOString(),
      startTime: session.startTime.toISOString(),
      endTime: session.endTime.toISOString(),
      expiresAt: session.qrCodeExpiresAt?.toISOString(),
      requiresGeofencing: session.attendancePolicy.requireGeofencing,
      geofenceRadius: session.geofenceRadius,
      location: session.location
    };

    return JSON.stringify(qrData);
  }

  /**
   * Verify QR code authenticity using embedded hash
   */
  private verifyQRCodeAuthenticity(qrCode: string, sessionId: string): boolean {
    try {
      const parts = qrCode.split('_');
      if (parts.length < 4 || parts[0] !== 'ATT') {
        return false;
      }

      const timestamp = parseInt(parts[1]);
      const embeddedHash = parts[2];
      const expectedHash = this.createSessionHash(sessionId, timestamp);

      return embeddedHash === expectedHash;
    } catch {
      return false;
    }
  }

  /**
   * Create session hash for QR code verification
   */
  private createSessionHash(sessionId: string, timestamp: number): string {
    const data = `${sessionId}:${timestamp}`;
    return crypto.createHash('sha256').update(data).digest('hex').substring(0, 12);
  }

  /**
   * Check for suspicious scan patterns
   */
  async detectSuspiciousActivity(studentId: string, sessionId: string, scanData: QRScanDto) {
    const recentScans = await this.prisma.qRCodeScan.findMany({
      where: {
        studentId,
        scanTime: {
          gte: new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
        }
      },
      orderBy: { scanTime: 'desc' }
    });

    const suspiciousPatterns = [];

    // Check for rapid successive scans
    if (recentScans.length > 3) {
      suspiciousPatterns.push('rapid_scanning');
    }

    // Check for location inconsistencies
    if (scanData.latitude && scanData.longitude) {
      const locationVariance = this.calculateLocationVariance(recentScans, scanData);
      if (locationVariance > 1000) { // More than 1km variance
        suspiciousPatterns.push('location_inconsistency');
      }
    }

    // Check for device changes
    const uniqueDevices = new Set(recentScans.map(scan => 
      scan.deviceInfo ? JSON.stringify(scan.deviceInfo) : 'unknown'
    ));
    if (uniqueDevices.size > 2) {
      suspiciousPatterns.push('multiple_devices');
    }

    return suspiciousPatterns;
  }

  /**
   * Calculate location variance for suspicious activity detection
   */
  private calculateLocationVariance(recentScans: any[], currentScan: QRScanDto): number {
    if (!currentScan.latitude || !currentScan.longitude) return 0;

    const locationsWithData = recentScans.filter(scan => scan.latitude && scan.longitude);
    if (locationsWithData.length === 0) return 0;

    const distances = locationsWithData.map(scan => {
      return this.calculateDistance(
        currentScan.latitude!,
        currentScan.longitude!,
        scan.latitude,
        scan.longitude
      );
    });

    return Math.max(...distances);
  }

  /**
   * Calculate distance between two GPS coordinates (in meters)
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }

  /**
   * Get QR code scan analytics
   */
  async getQRCodeAnalytics(startDate?: Date, endDate?: Date) {
    const where: any = {};

    if (startDate || endDate) {
      where.scanTime = {
        ...(startDate && { gte: startDate }),
        ...(endDate && { lte: endDate })
      };
    }

    const scans = await this.prisma.qRCodeScan.findMany({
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
      }
    });

    const totalScans = scans.length;
    const validScans = scans.filter(scan => scan.isValid).length;
    const invalidScans = totalScans - validScans;

    // Group by course
    const scansByCourse = scans.reduce((acc, scan) => {
      if (scan.session) {
        const courseCode = scan.session.section.course.code;
        acc[courseCode] = (acc[courseCode] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    // Group by hour of day
    const scansByHour = scans.reduce((acc, scan) => {
      const hour = scan.scanTime.getHours();
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<number, number>);

    return {
      summary: {
        totalScans,
        validScans,
        invalidScans,
        successRate: totalScans > 0 ? (validScans / totalScans) * 100 : 0
      },
      distribution: {
        byCourse: scansByCourse,
        byHour: scansByHour
      }
    };
  }
}