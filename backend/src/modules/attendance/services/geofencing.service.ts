import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

export interface GeofenceLocation {
  latitude: number;
  longitude: number;
  radius: number; // in meters
}

export interface LocationCheck {
  studentLocation: {
    latitude: number;
    longitude: number;
    accuracy?: number;
  };
  requiredLocation: GeofenceLocation;
}

export interface GeofenceValidationResult {
  isValid: boolean;
  distance?: number;
  withinBoundary: boolean;
  suspiciousActivity?: string[];
  message?: string;
}

export interface LocationDto {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number;
  heading?: number;
  speed?: number;
  timestamp?: Date;
}

export interface GeofenceViolationDto {
  studentId: string;
  sessionId?: string;
  attemptedLocation: string;
  latitude: number;
  longitude: number;
  requiredLatitude?: number;
  requiredLongitude?: number;
  distanceFromRequired?: number;
  violationType: 'OUTSIDE_GEOFENCE' | 'GPS_SPOOFING' | 'SUSPICIOUS_LOCATION' | 'DEVICE_MISMATCH';
  deviceInfo?: any;
  ipAddress?: string;
}

@Injectable()
export class GeofencingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Validate if student location is within geofence
   */
  async validateLocation(check: LocationCheck): Promise<GeofenceValidationResult> {
    const { studentLocation, requiredLocation } = check;

    // Calculate distance between student and required location
    const distance = this.calculateDistance(
      studentLocation.latitude,
      studentLocation.longitude,
      requiredLocation.latitude,
      requiredLocation.longitude
    );

    const withinBoundary = distance <= requiredLocation.radius;

    // Check for GPS spoofing indicators
    const suspiciousActivity = this.detectGPSSpoofing(studentLocation);

    return {
      isValid: withinBoundary && suspiciousActivity.length === 0,
      distance: Math.round(distance),
      withinBoundary,
      suspiciousActivity: suspiciousActivity.length > 0 ? suspiciousActivity : undefined,
      message: this.generateLocationMessage(distance, requiredLocation.radius, withinBoundary, suspiciousActivity)
    };
  }

  /**
   * Validate attendance location for a session
   */
  async validateAttendanceLocation(
    sessionId: string, 
    studentId: string, 
    studentLocation: LocationDto
  ): Promise<GeofenceValidationResult> {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: { 
        attendancePolicy: true,
        section: true
      }
    });

    if (!session) {
      throw new BadRequestException('Session not found');
    }

    if (!session.attendancePolicy.requireGeofencing) {
      return {
        isValid: true,
        withinBoundary: true,
        message: 'Geofencing not required for this session'
      };
    }

    if (!session.geofenceLatitude || !session.geofenceLongitude || !session.geofenceRadius) {
      throw new BadRequestException('Session geofence not configured');
    }

    const validation = await this.validateLocation({
      studentLocation: {
        latitude: studentLocation.latitude,
        longitude: studentLocation.longitude,
        accuracy: studentLocation.accuracy
      },
      requiredLocation: {
        latitude: Number(session.geofenceLatitude),
        longitude: Number(session.geofenceLongitude),
        radius: session.geofenceRadius
      }
    });

    // Log violation if outside geofence or suspicious activity detected
    if (!validation.isValid) {
      await this.logGeofenceViolation({
        studentId,
        sessionId,
        attemptedLocation: `${studentLocation.latitude},${studentLocation.longitude}`,
        latitude: studentLocation.latitude,
        longitude: studentLocation.longitude,
        requiredLatitude: Number(session.geofenceLatitude),
        requiredLongitude: Number(session.geofenceLongitude),
        distanceFromRequired: validation.distance,
        violationType: validation.suspiciousActivity?.length ? 'GPS_SPOOFING' : 'OUTSIDE_GEOFENCE'
      });
    }

    return validation;
  }

  /**
   * Calculate distance between two GPS coordinates using Haversine formula
   */
  calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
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
   * Detect potential GPS spoofing
   */
  detectGPSSpoofing(location: LocationDto): string[] {
    const suspiciousIndicators = [];

    // Check location accuracy
    if (location.accuracy !== undefined) {
      if (location.accuracy > 100) {
        suspiciousIndicators.push('poor_gps_accuracy');
      }
      if (location.accuracy < 1) {
        suspiciousIndicators.push('unnaturally_high_accuracy');
      }
    }

    // Check for impossible coordinates
    if (Math.abs(location.latitude) > 90 || Math.abs(location.longitude) > 180) {
      suspiciousIndicators.push('invalid_coordinates');
    }

    // Check for exact decimal patterns (often indicates spoofing)
    const latStr = location.latitude.toString();
    const lonStr = location.longitude.toString();
    
    if (this.hasRepeatingPattern(latStr) || this.hasRepeatingPattern(lonStr)) {
      suspiciousIndicators.push('suspicious_coordinate_pattern');
    }

    // Check for speed inconsistencies
    if (location.speed !== undefined && location.speed > 200) { // > 200 m/s is suspicious
      suspiciousIndicators.push('impossible_speed');
    }

    return suspiciousIndicators;
  }

  /**
   * Check if a coordinate string has repeating patterns
   */
  private hasRepeatingPattern(coordStr: string): boolean {
    // Check for repeating digits or simple patterns
    const decimal = coordStr.split('.')[1];
    if (!decimal) return false;

    // Check for more than 4 repeating digits
    const repeatingDigits = /(.)\1{4,}/.test(decimal);
    
    // Check for simple patterns like 123456 or 000000
    const simplePatterns = /(012345|123456|000000|111111|222222|333333|444444|555555|666666|777777|888888|999999)/.test(decimal);
    
    return repeatingDigits || simplePatterns;
  }

  /**
   * Log geofence violation
   */
  async logGeofenceViolation(violation: GeofenceViolationDto) {
    return this.prisma.geofenceViolation.create({
      data: {
        studentId: violation.studentId,
        sessionId: violation.sessionId,
        attemptedLocation: violation.attemptedLocation,
        latitude: violation.latitude,
        longitude: violation.longitude,
        requiredLatitude: violation.requiredLatitude,
        requiredLongitude: violation.requiredLongitude,
        distanceFromRequired: violation.distanceFromRequired,
        violationType: violation.violationType,
        deviceInfo: violation.deviceInfo,
        ipAddress: violation.ipAddress
      }
    });
  }

  /**
   * Get geofence violations for a student
   */
  async getStudentViolations(studentId: string, limit = 50) {
    return this.prisma.geofenceViolation.findMany({
      where: { studentId },
      orderBy: { createdAt: 'desc' },
      take: limit,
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
    });
  }

  /**
   * Get geofence violations for a session
   */
  async getSessionViolations(sessionId: string) {
    return this.prisma.geofenceViolation.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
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
    });
  }

  /**
   * Analyze location patterns for suspicious activity
   */
  async analyzeLocationPatterns(studentId: string, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const violations = await this.prisma.geofenceViolation.findMany({
      where: {
        studentId,
        createdAt: { gte: startDate }
      },
      orderBy: { createdAt: 'desc' }
    });

    const patterns = {
      totalViolations: violations.length,
      violationsByType: violations.reduce((acc, v) => {
        acc[v.violationType] = (acc[v.violationType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      averageDistanceFromRequired: violations
        .filter(v => v.distanceFromRequired)
        .reduce((sum, v) => sum + v.distanceFromRequired!, 0) / 
        violations.filter(v => v.distanceFromRequired).length || 0,
      suspiciousLocations: this.identifySuspiciousLocations(violations),
      riskLevel: this.calculateRiskLevel(violations)
    };

    return patterns;
  }

  /**
   * Identify locations that appear suspicious based on violation patterns
   */
  private identifySuspiciousLocations(violations: any[]) {
    const locationCounts = violations.reduce((acc, violation) => {
      const key = `${violation.latitude.toFixed(4)},${violation.longitude.toFixed(4)}`;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Locations with multiple violations are suspicious
    return Object.entries(locationCounts)
      .filter(([, count]) => (count as number) > 1)
      .map(([location, count]) => ({ location, count: count as number }))
      .sort((a, b) => b.count - a.count);
  }

  /**
   * Calculate risk level based on violation patterns
   */
  private calculateRiskLevel(violations: any[]): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    const violationCount = violations.length;
    const spoofingViolations = violations.filter(v => v.violationType === 'GPS_SPOOFING').length;
    const recentViolations = violations.filter(v => 
      new Date(v.createdAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    ).length;

    if (spoofingViolations > 2 || recentViolations > 5) {
      return 'CRITICAL';
    } else if (spoofingViolations > 0 || recentViolations > 3 || violationCount > 10) {
      return 'HIGH';
    } else if (recentViolations > 1 || violationCount > 5) {
      return 'MEDIUM';
    } else {
      return 'LOW';
    }
  }

  /**
   * Generate human-readable message for location validation
   */
  private generateLocationMessage(
    distance: number, 
    requiredRadius: number, 
    withinBoundary: boolean, 
    suspiciousActivity: string[]
  ): string {
    if (suspiciousActivity.length > 0) {
      return `Suspicious location detected: ${suspiciousActivity.join(', ')}`;
    }

    if (!withinBoundary) {
      const extraDistance = distance - requiredRadius;
      return `You are ${Math.round(extraDistance)}m outside the required location (${Math.round(distance)}m away, ${requiredRadius}m required)`;
    }

    return `Location verified - you are ${Math.round(distance)}m from the required location`;
  }

  /**
   * Check if device location permissions are properly configured
   */
  validateLocationPermissions(deviceInfo: any): boolean {
    // Check if device info contains location permission status
    if (!deviceInfo || !deviceInfo.permissions) {
      return false;
    }

    return deviceInfo.permissions.location === 'granted' && 
           deviceInfo.permissions.precise_location === 'granted';
  }

  /**
   * Get geofence statistics for analytics
   */
  async getGeofenceStatistics(startDate?: Date, endDate?: Date) {
    const where: any = {};

    if (startDate || endDate) {
      where.createdAt = {
        ...(startDate && { gte: startDate }),
        ...(endDate && { lte: endDate })
      };
    }

    const violations = await this.prisma.geofenceViolation.findMany({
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
        }
      }
    });

    const totalViolations = violations.length;
    const uniqueStudents = new Set(violations.map(v => v.studentId)).size;

    const violationsByType = violations.reduce((acc, v) => {
      acc[v.violationType] = (acc[v.violationType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const averageDistance = violations
      .filter(v => v.distanceFromRequired)
      .reduce((sum, v) => sum + v.distanceFromRequired!, 0) / 
      violations.filter(v => v.distanceFromRequired).length || 0;

    return {
      summary: {
        totalViolations,
        uniqueStudents,
        averageDistance: Math.round(averageDistance)
      },
      breakdown: {
        byType: violationsByType,
        byStudent: violations.reduce((acc, v) => {
          const studentName = `${v.student.user.profile?.firstName} ${v.student.user.profile?.lastName}`;
          acc[studentName] = (acc[studentName] || 0) + 1;
          return acc;
        }, {} as Record<string, number>)
      }
    };
  }

  /**
   * Test geofence configuration
   */
  async testGeofenceConfiguration(sessionId: string) {
    const session = await this.prisma.attendanceSession.findUnique({
      where: { id: sessionId },
      include: { attendancePolicy: true }
    });

    if (!session) {
      throw new BadRequestException('Session not found');
    }

    if (!session.attendancePolicy.requireGeofencing) {
      return {
        configured: false,
        message: 'Geofencing is not enabled for this session'
      };
    }

    if (!session.geofenceLatitude || !session.geofenceLongitude || !session.geofenceRadius) {
      return {
        configured: false,
        message: 'Geofence coordinates or radius not configured'
      };
    }

    // Test various distances to ensure the geofence is working
    const testPoints = [
      { lat: Number(session.geofenceLatitude), lon: Number(session.geofenceLongitude), expected: 'inside' },
      { lat: Number(session.geofenceLatitude) + 0.001, lon: Number(session.geofenceLongitude), expected: 'boundary' },
      { lat: Number(session.geofenceLatitude) + 0.01, lon: Number(session.geofenceLongitude), expected: 'outside' }
    ];

    const results = testPoints.map(point => {
      const distance = this.calculateDistance(
        point.lat,
        point.lon,
        Number(session.geofenceLatitude!),
        Number(session.geofenceLongitude!)
      );
      
      return {
        coordinates: `${point.lat}, ${point.lon}`,
        distance: Math.round(distance),
        withinRadius: distance <= session.geofenceRadius!,
        expected: point.expected
      };
    });

    return {
      configured: true,
      geofence: {
        latitude: Number(session.geofenceLatitude),
        longitude: session.geofenceLongitude,
        radius: session.geofenceRadius
      },
      testResults: results
    };
  }
}