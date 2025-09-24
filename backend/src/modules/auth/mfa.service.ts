import { Injectable } from '@nestjs/common';
import * as speakeasy from 'speakeasy';
import * as crypto from 'crypto';
import { PrismaService } from '../../shared/services/prisma.service';

@Injectable()
export class MfaService {
  constructor(private readonly prisma: PrismaService) {}

  async verifyMfaCode(userId: string, code: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { mfaSecret: true, backupCodes: true }
    });

    if (!user || !user.mfaSecret) {
      return false;
    }

    // Verify TOTP code
    const verified = speakeasy.totp.verify({
      secret: user.mfaSecret,
      encoding: 'base32',
      token: code,
      window: 2 // Allow 2-step tolerance for time drift
    });

    if (verified) {
      return true;
    }

    // Check backup codes if TOTP failed
    if (user.backupCodes && user.backupCodes.length > 0) {
      const hashedCode = this.hashBackupCode(code);
      const codeIndex = user.backupCodes.findIndex(
        backupCode => backupCode === hashedCode
      );

      if (codeIndex !== -1) {
        // Remove used backup code
        const updatedBackupCodes = [...user.backupCodes];
        updatedBackupCodes.splice(codeIndex, 1);
        
        await this.prisma.user.update({
          where: { id: userId },
          data: { backupCodes: updatedBackupCodes }
        });

        return true;
      }
    }

    return false;
  }

  async generateBackupCodes(userId: string): Promise<string[]> {
    const codes = [];
    const hashedCodes = [];

    // Generate 10 backup codes
    for (let i = 0; i < 10; i++) {
      const code = this.generateBackupCode();
      codes.push(code);
      hashedCodes.push(this.hashBackupCode(code));
    }

    // Store hashed codes in database
    await this.prisma.user.update({
      where: { id: userId },
      data: { backupCodes: hashedCodes }
    });

    return codes;
  }

  private generateBackupCode(): string {
    // Generate 8-digit backup code
    return Math.random().toString().slice(2, 10);
  }

  private hashBackupCode(code: string): string {
    return crypto.createHash('sha256').update(code).digest('hex');
  }

  async regenerateBackupCodes(userId: string): Promise<string[]> {
    return this.generateBackupCodes(userId);
  }

  async getBackupCodesCount(userId: string): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { backupCodes: true }
    });

    return user?.backupCodes?.length || 0;
  }
}