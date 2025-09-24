import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/services/prisma.service';

export interface AuditLogData {
  action: string;
  userId?: string;
  email?: string;
  resource?: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: any;
  success: boolean;
  errorMessage?: string;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(data: AuditLogData): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: data.userId,
          action: data.action,
          resource: data.resource,
          resourceId: data.resourceId,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          metadata: data.metadata,
          success: data.success,
          errorMessage: data.errorMessage,
        }
      });
    } catch (error) {
      // Log to console if database logging fails
      console.error('Failed to log audit event:', error);
      console.error('Audit data:', data);
    }
  }

  async getAuditLogs(filters: {
    userId?: string;
    action?: string;
    resource?: string;
    success?: boolean;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
    offset?: number;
  }) {
    const where: any = {};

    if (filters.userId) where.userId = filters.userId;
    if (filters.action) where.action = filters.action;
    if (filters.resource) where.resource = filters.resource;
    if (filters.success !== undefined) where.success = filters.success;
    
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = filters.startDate;
      if (filters.endDate) where.createdAt.lte = filters.endDate;
    }

    return this.prisma.auditLog.findMany({
      where,
      include: {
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
      },
      orderBy: { createdAt: 'desc' },
      take: filters.limit || 100,
      skip: filters.offset || 0
    });
  }

  async getSecurityEvents(timeWindow: number = 24): Promise<any[]> {
    const since = new Date();
    since.setHours(since.getHours() - timeWindow);

    return this.prisma.auditLog.findMany({
      where: {
        createdAt: { gte: since },
        action: {
          in: [
            'LOGIN_FAILED',
            'ACCOUNT_LOCKED',
            'MFA_FAILED',
            'PASSWORD_RESET_REQUESTED',
            'SUSPICIOUS_ACTIVITY'
          ]
        }
      },
      include: {
        user: {
          select: {
            email: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}