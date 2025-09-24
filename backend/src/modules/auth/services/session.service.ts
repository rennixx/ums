import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/services/prisma.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SessionService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService
  ) {}

  async createSession(
    userId: string,
    refreshToken: string,
    deviceInfo: {
      userAgent?: string;
      ipAddress?: string;
    }
  ) {
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 
      this.configService.get('JWT_EXPIRES_IN_HOURS', 24)
    );

    return this.prisma.session.create({
      data: {
        userId,
        refreshToken,
        ipAddress: deviceInfo.ipAddress,
        userAgent: deviceInfo.userAgent,
        expiresAt,
        isActive: true
      }
    });
  }

  async findActiveSession(sessionId: string) {
    return this.prisma.session.findFirst({
      where: {
        id: sessionId,
        isActive: true,
        expiresAt: {
          gt: new Date()
        }
      },
      include: {
        user: {
          include: {
            profile: true,
            userRoles: {
              include: {
                role: true
              }
            }
          }
        }
      }
    });
  }

  async invalidateSession(sessionId: string) {
    return this.prisma.session.update({
      where: { id: sessionId },
      data: {
        isActive: false,
        revokedAt: new Date()
      }
    });
  }

  async invalidateAllUserSessions(userId: string) {
    return this.prisma.session.updateMany({
      where: {
        userId,
        isActive: true
      },
      data: {
        isActive: false,
        revokedAt: new Date()
      }
    });
  }

  async getUserActiveSessions(userId: string) {
    return this.prisma.session.findMany({
      where: {
        userId,
        isActive: true,
        expiresAt: {
          gt: new Date()
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  async updateSession(sessionId: string, accessToken?: string) {
    return this.prisma.session.update({
      where: { id: sessionId },
      data: {
        ...(accessToken && { accessToken })
      }
    });
  }

  async cleanupExpiredSessions() {
    return this.prisma.session.deleteMany({
      where: {
        OR: [
          {
            expiresAt: {
              lt: new Date()
            }
          },
          {
            isActive: false,
            revokedAt: {
              lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
            }
          }
        ]
      }
    });
  }
}