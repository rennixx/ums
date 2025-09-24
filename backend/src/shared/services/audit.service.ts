import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async logAction(
    userId: string,
    action: string,
    resource: string,
    resourceId?: string,
    metadata?: any,
    ipAddress?: string
  ) {
    return this.prisma.auditLog.create({
      data: {
        userId,
        action,
        resource,
        resourceId,
        metadata,
        ipAddress
      }
    });
  }

  async getAuditLogs(
    userId?: string,
    resource?: string,
    action?: string,
    limit = 100
  ) {
    return this.prisma.auditLog.findMany({
      where: {
        ...(userId && { userId }),
        ...(resource && { resource }),
        ...(action && { action })
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        user: {
          include: {
            profile: true
          }
        }
      }
    });
  }
}