import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../../config/prisma.service';

export interface CreateAttendancePolicyDto {
  name: string;
  description?: string;
  minimumAttendanceRate: number;
  gracePeriodMinutes?: number;
  allowLateEntry?: boolean;
  maxLateEntriesPerMonth?: number;
  requireGeofencing?: boolean;
  geofenceRadius?: number;
  qrCodeExpiryMinutes?: number;
  isDefault?: boolean;
  createdBy: string;
}

export interface UpdateAttendancePolicyDto {
  name?: string;
  description?: string;
  minimumAttendanceRate?: number;
  gracePeriodMinutes?: number;
  allowLateEntry?: boolean;
  maxLateEntriesPerMonth?: number;
  requireGeofencing?: boolean;
  geofenceRadius?: number;
  qrCodeExpiryMinutes?: number;
  isDefault?: boolean;
  isActive?: boolean;
}

export interface PolicyValidationResult {
  isValid: boolean;
  violations: Array<{
    type: string;
    message: string;
    severity: 'warning' | 'error';
  }>;
}

@Injectable()
export class AttendancePolicyService {
  constructor(private prisma: PrismaService) {}

  /**
   * Create a new attendance policy
   */
  async createPolicy(data: CreateAttendancePolicyDto) {
    // Validate attendance rate
    if (data.minimumAttendanceRate < 0 || data.minimumAttendanceRate > 100) {
      throw new BadRequestException('Minimum attendance rate must be between 0 and 100');
    }

    // Check if name already exists
    const existingPolicy = await this.prisma.attendancePolicy.findFirst({
      where: { name: data.name }
    });

    if (existingPolicy) {
      throw new ConflictException('A policy with this name already exists');
    }

    // If setting as default, unset other default policies
    if (data.isDefault) {
      await this.prisma.attendancePolicy.updateMany({
        where: { isDefault: true },
        data: { isDefault: false }
      });
    }

    const policy = await this.prisma.attendancePolicy.create({
      data: {
        name: data.name,
        description: data.description,
        minimumAttendanceRate: data.minimumAttendanceRate,
        gracePeriodMinutes: data.gracePeriodMinutes || 15,
        allowLateEntry: data.allowLateEntry ?? true,
        maxLateEntriesPerMonth: data.maxLateEntriesPerMonth || 3,
        requireGeofencing: data.requireGeofencing || false,
        geofenceRadius: data.geofenceRadius,
        qrCodeExpiryMinutes: data.qrCodeExpiryMinutes || 10,
        isDefault: data.isDefault || false,
        createdBy: data.createdBy
      }
    });

    return policy;
  }

  /**
   * Update attendance policy
   */
  async updatePolicy(policyId: string, data: UpdateAttendancePolicyDto) {
    const policy = await this.prisma.attendancePolicy.findUnique({
      where: { id: policyId }
    });

    if (!policy) {
      throw new NotFoundException('Attendance policy not found');
    }

    // Validate attendance rate if provided
    if (data.minimumAttendanceRate !== undefined) {
      if (data.minimumAttendanceRate < 0 || data.minimumAttendanceRate > 100) {
        throw new BadRequestException('Minimum attendance rate must be between 0 and 100');
      }
    }

    // Check name uniqueness if changing name
    if (data.name && data.name !== policy.name) {
      const existingPolicy = await this.prisma.attendancePolicy.findFirst({
        where: { 
          name: data.name,
          id: { not: policyId }
        }
      });

      if (existingPolicy) {
        throw new ConflictException('A policy with this name already exists');
      }
    }

    // If setting as default, unset other default policies
    if (data.isDefault) {
      await this.prisma.attendancePolicy.updateMany({
        where: { 
          isDefault: true,
          id: { not: policyId }
        },
        data: { isDefault: false }
      });
    }

    const updatedPolicy = await this.prisma.attendancePolicy.update({
      where: { id: policyId },
      data: {
        ...data,
        updatedAt: new Date()
      }
    });

    return updatedPolicy;
  }

  /**
   * Get all attendance policies
   */
  async getAllPolicies(includeInactive = false) {
    const where = includeInactive ? {} : { isActive: true };

    return this.prisma.attendancePolicy.findMany({
      where,
      include: {
        _count: {
          select: {
            sections: true,
            attendanceSessions: true
          }
        }
      },
      orderBy: [
        { isDefault: 'desc' },
        { createdAt: 'desc' }
      ]
    });
  }

  /**
   * Get policy by ID
   */
  async getPolicyById(policyId: string) {
    const policy = await this.prisma.attendancePolicy.findUnique({
      where: { id: policyId },
      include: {
        sections: {
          include: {
            course: true
          }
        },
        attendanceSessions: {
          include: {
            section: {
              include: {
                course: true
              }
            }
          },
          take: 10,
          orderBy: { sessionDate: 'desc' }
        },
        _count: {
          select: {
            sections: true,
            attendanceSessions: true
          }
        }
      }
    });

    if (!policy) {
      throw new NotFoundException('Attendance policy not found');
    }

    return policy;
  }

  /**
   * Get default policy
   */
  async getDefaultPolicy() {
    const policy = await this.prisma.attendancePolicy.findFirst({
      where: { 
        isDefault: true,
        isActive: true
      }
    });

    if (!policy) {
      throw new NotFoundException('No default attendance policy found');
    }

    return policy;
  }

  /**
   * Set policy as default
   */
  async setAsDefault(policyId: string) {
    const policy = await this.prisma.attendancePolicy.findUnique({
      where: { id: policyId }
    });

    if (!policy) {
      throw new NotFoundException('Attendance policy not found');
    }

    if (!policy.isActive) {
      throw new BadRequestException('Cannot set inactive policy as default');
    }

    // Unset other default policies
    await this.prisma.attendancePolicy.updateMany({
      where: { isDefault: true },
      data: { isDefault: false }
    });

    // Set this policy as default
    const updatedPolicy = await this.prisma.attendancePolicy.update({
      where: { id: policyId },
      data: { isDefault: true }
    });

    return updatedPolicy;
  }

  /**
   * Delete attendance policy
   */
  async deletePolicy(policyId: string): Promise<void> {
    const policy = await this.prisma.attendancePolicy.findUnique({
      where: { id: policyId },
      include: {
        _count: {
          select: {
            sections: true,
            attendanceSessions: true
          }
        }
      }
    });

    if (!policy) {
      throw new NotFoundException('Attendance policy not found');
    }

    if (policy.isDefault) {
      throw new BadRequestException('Cannot delete the default attendance policy');
    }

    if (policy._count.sections > 0 || policy._count.attendanceSessions > 0) {
      throw new BadRequestException('Cannot delete policy that is being used by sections or sessions');
    }

    await this.prisma.attendancePolicy.delete({
      where: { id: policyId }
    });
  }

  /**
   * Deactivate policy instead of deleting
   */
  async deactivatePolicy(policyId: string) {
    const policy = await this.prisma.attendancePolicy.findUnique({
      where: { id: policyId }
    });

    if (!policy) {
      throw new NotFoundException('Attendance policy not found');
    }

    if (policy.isDefault) {
      throw new BadRequestException('Cannot deactivate the default attendance policy');
    }

    const updatedPolicy = await this.prisma.attendancePolicy.update({
      where: { id: policyId },
      data: { isActive: false }
    });

    return updatedPolicy;
  }

  /**
   * Activate policy
   */
  async activatePolicy(policyId: string) {
    const policy = await this.prisma.attendancePolicy.findUnique({
      where: { id: policyId }
    });

    if (!policy) {
      throw new NotFoundException('Attendance policy not found');
    }

    const updatedPolicy = await this.prisma.attendancePolicy.update({
      where: { id: policyId },
      data: { isActive: true }
    });

    return updatedPolicy;
  }

  /**
   * Validate policy configuration
   */
  validatePolicyConfiguration(policy: CreateAttendancePolicyDto | UpdateAttendancePolicyDto): PolicyValidationResult {
    const violations: Array<{
      type: string;
      message: string;
      severity: 'warning' | 'error';
    }> = [];

    // Check minimum attendance rate
    if (policy.minimumAttendanceRate !== undefined) {
      if (policy.minimumAttendanceRate < 50) {
        violations.push({
          type: 'low_attendance_requirement',
          message: 'Minimum attendance rate below 50% may be too lenient',
          severity: 'warning'
        });
      }

      if (policy.minimumAttendanceRate > 95) {
        violations.push({
          type: 'high_attendance_requirement',
          message: 'Minimum attendance rate above 95% may be too strict',
          severity: 'warning'
        });
      }
    }

    // Check grace period
    if (policy.gracePeriodMinutes !== undefined) {
      if (policy.gracePeriodMinutes > 30) {
        violations.push({
          type: 'long_grace_period',
          message: 'Grace period longer than 30 minutes may be too lenient',
          severity: 'warning'
        });
      }

      if (policy.gracePeriodMinutes < 5) {
        violations.push({
          type: 'short_grace_period',
          message: 'Grace period shorter than 5 minutes may be too strict',
          severity: 'warning'
        });
      }
    }

    // Check geofencing configuration
    if (policy.requireGeofencing) {
      if (!policy.geofenceRadius) {
        violations.push({
          type: 'missing_geofence_radius',
          message: 'Geofencing is enabled but no radius is specified',
          severity: 'error'
        });
      } else if (policy.geofenceRadius < 10) {
        violations.push({
          type: 'small_geofence_radius',
          message: 'Geofence radius smaller than 10 meters may cause false positives',
          severity: 'warning'
        });
      } else if (policy.geofenceRadius > 500) {
        violations.push({
          type: 'large_geofence_radius',
          message: 'Geofence radius larger than 500 meters may be too permissive',
          severity: 'warning'
        });
      }
    }

    // Check QR code expiry
    if (policy.qrCodeExpiryMinutes !== undefined) {
      if (policy.qrCodeExpiryMinutes < 5) {
        violations.push({
          type: 'short_qr_expiry',
          message: 'QR code expiry shorter than 5 minutes may inconvenience students',
          severity: 'warning'
        });
      }

      if (policy.qrCodeExpiryMinutes > 60) {
        violations.push({
          type: 'long_qr_expiry',
          message: 'QR code expiry longer than 60 minutes may reduce security',
          severity: 'warning'
        });
      }
    }

    // Check late entry settings
    if (policy.allowLateEntry === false && policy.gracePeriodMinutes && policy.gracePeriodMinutes > 0) {
      violations.push({
        type: 'conflicting_late_settings',
        message: 'Late entry is disabled but grace period is set',
        severity: 'warning'
      });
    }

    return {
      isValid: violations.filter(v => v.severity === 'error').length === 0,
      violations
    };
  }

  /**
   * Get policy usage statistics
   */
  async getPolicyUsageStats(policyId: string) {
    const policy = await this.prisma.attendancePolicy.findUnique({
      where: { id: policyId },
      include: {
        sections: {
          include: {
            course: true,
            enrollments: true
          }
        },
        attendanceSessions: {
          include: {
            attendanceRecords: true
          }
        }
      }
    });

    if (!policy) {
      throw new NotFoundException('Attendance policy not found');
    }

    const totalSections = policy.sections.length;
    const totalSessions = policy.attendanceSessions.length;
    const totalStudentsAffected = policy.sections.reduce((sum, section) => sum + section.enrollments.length, 0);
    
    const sessionsWithRecords = policy.attendanceSessions.filter(session => session.attendanceRecords.length > 0);
    const totalAttendanceRecords = policy.attendanceSessions.reduce((sum, session) => sum + session.attendanceRecords.length, 0);
    
    const averageAttendanceRate = sessionsWithRecords.length > 0 
      ? sessionsWithRecords.reduce((sum, session) => sum + Number(session.attendanceRate || 0), 0) / sessionsWithRecords.length
      : 0;

    return {
      policy: {
        id: policy.id,
        name: policy.name,
        isDefault: policy.isDefault,
        isActive: policy.isActive
      },
      usage: {
        totalSections,
        totalSessions,
        totalStudentsAffected,
        totalAttendanceRecords,
        averageAttendanceRate: Math.round(averageAttendanceRate * 100) / 100
      },
      compliance: {
        sessionsWithCompleteAttendance: sessionsWithRecords.length,
        sessionsWithIncompleteAttendance: totalSessions - sessionsWithRecords.length
      }
    };
  }

  /**
   * Clone policy
   */
  async clonePolicy(policyId: string, newName: string, createdBy: string) {
    const originalPolicy = await this.prisma.attendancePolicy.findUnique({
      where: { id: policyId }
    });

    if (!originalPolicy) {
      throw new NotFoundException('Original attendance policy not found');
    }

    // Check if new name already exists
    const existingPolicy = await this.prisma.attendancePolicy.findFirst({
      where: { name: newName }
    });

    if (existingPolicy) {
      throw new ConflictException('A policy with this name already exists');
    }

    const clonedPolicy = await this.prisma.attendancePolicy.create({
      data: {
        name: newName,
        description: `Copy of ${originalPolicy.name}${originalPolicy.description ? ': ' + originalPolicy.description : ''}`,
        minimumAttendanceRate: originalPolicy.minimumAttendanceRate,
        gracePeriodMinutes: originalPolicy.gracePeriodMinutes,
        allowLateEntry: originalPolicy.allowLateEntry,
        maxLateEntriesPerMonth: originalPolicy.maxLateEntriesPerMonth,
        requireGeofencing: originalPolicy.requireGeofencing,
        geofenceRadius: originalPolicy.geofenceRadius,
        qrCodeExpiryMinutes: originalPolicy.qrCodeExpiryMinutes,
        isDefault: false, // Cloned policies are never default
        createdBy
      }
    });

    return clonedPolicy;
  }
}