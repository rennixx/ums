import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../config/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    email: string;
    password: string;
    profile: {
      firstName: string;
      lastName: string;
    };
  }) {
    return this.prisma.user.create({
      data: {
        email: data.email,
        password: data.password,
        profile: {
          create: {
            firstName: data.profile.firstName,
            lastName: data.profile.lastName,
          },
        },
      },
      include: {
        profile: true,
      },
    });
  }

  async findById(id: string, options?: { include?: Prisma.UserInclude }) {
    return this.prisma.user.findUnique({
      where: { id },
      ...options,
    });
  }

  async findByEmail(email: string, options?: { include?: Prisma.UserInclude }) {
    return this.prisma.user.findUnique({
      where: { email },
      ...options,
    });
  }

  async storeRefreshToken(
    userId: string, 
    refreshToken: string, 
    ipAddress?: string, 
    userAgent?: string
  ) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days

    return this.prisma.session.create({
      data: {
        userId,
        refreshToken,
        expiresAt,
        ipAddress,
        userAgent,
      },
    });
  }

  async validateRefreshToken(userId: string, refreshToken: string) {
    const session = await this.prisma.session.findUnique({
      where: { refreshToken },
    });

    return (
      session &&
      session.userId === userId &&
      session.expiresAt > new Date() &&
      !session.revokedAt
    );
  }

  async revokeRefreshToken(userId: string, refreshToken: string) {
    return this.prisma.session.updateMany({
      where: {
        userId,
        refreshToken,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async findAll(params: {
    skip?: number;
    take?: number;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params;
    return this.prisma.user.findMany({
      skip,
      take,
      where,
      orderBy,
      include: {
        profile: true,
      },
    });
  }

  async update(id: string, data: Prisma.UserUpdateInput) {
    return this.prisma.user.update({
      where: { id },
      data,
      include: {
        profile: true,
      },
    });
  }

  async delete(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        isActive: false,
      },
    });
  }

  async findMany(options: {
    page: number;
    limit: number;
    search?: string;
  }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;
    
    const where = search
      ? {
          OR: [
            { email: { contains: search, mode: 'insensitive' as const } },
            { profile: { firstName: { contains: search, mode: 'insensitive' as const } } },
            { profile: { lastName: { contains: search, mode: 'insensitive' as const } } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          profile: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async assignRole(userId: string, role: string) {
    // For now, just log the role assignment
    console.log(`Assigning role ${role} to user ${userId}`);
    return { success: true, role };
  }

  async generateEmailVerification(userId: string) {
    const token = Math.random().toString(36).substring(2, 15);
    console.log(`Generated email verification token for user ${userId}: ${token}`);
    return { token };
  }

  async updateLoginSuccess(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        lastLoginAt: new Date(),
        loginAttempts: 0,
      },
    });
  }

  async updateMfaSecret(userId: string, secret: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        mfaSecret: secret,
      },
    });
  }

  async enableMfa(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        mfaEnabled: true,
      },
    });
  }

  async disableMfa(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        mfaEnabled: false,
        mfaSecret: null,
      },
    });
  }

  async updatePassword(userId: string, hashedPassword: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
        passwordChangedAt: new Date(),
      },
    });
  }

  async generatePasswordReset(userId: string) {
    const token = Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour
    
    console.log(`Generated password reset token for user ${userId}: ${token}`);
    return { token, expiresAt };
  }

  async validatePasswordResetToken(token: string) {
    // In a real implementation, this would check a password_reset_tokens table
    console.log(`Validating password reset token: ${token}`);
    return { userId: 'mock-user-id', valid: true };
  }

  async resetPassword(userId: string, hashedPassword: string, token: string) {
    console.log(`Resetting password for user ${userId} with token ${token}`);
    return this.updatePassword(userId, hashedPassword);
  }

  async revokeAllRefreshTokens(userId: string) {
    return this.prisma.session.deleteMany({
      where: { userId },
    });
  }

  async incrementLoginAttempts(userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        loginAttempts: {
          increment: 1,
        },
      },
    });
  }

  async lockAccount(userId: string) {
    const lockUntil = new Date();
    lockUntil.setMinutes(lockUntil.getMinutes() + 30); // Lock for 30 minutes
    
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        lockedUntil: lockUntil,
      },
    });
  }
}