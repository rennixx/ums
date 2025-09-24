import { 
  Injectable, 
  UnauthorizedException, 
  BadRequestException,
  ForbiddenException,
  ConflictException 
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import * as speakeasy from 'speakeasy';
import * as QRCode from 'qrcode';
import { UserService } from '../user/user.service';
import { AuditService } from '../audit/audit.service';
import { PasswordService } from './password.service';
import { MfaService } from './mfa.service';
import { 
  LoginDto, 
  RegisterDto, 
  RefreshTokenDto,
  ChangePasswordDto,
  EnableMfaDto,
  VerifyMfaDto,
  ForgotPasswordDto,
  ResetPasswordDto
} from './dto';
import { AuthResponse, MfaSetupResponse } from './interfaces/auth.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
    private readonly passwordService: PasswordService,
    private readonly mfaService: MfaService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.userService.findByEmail(email);
    if (user && await argon2.verify(user.password, password)) {
      const { password: _, ...result } = user;
      return result;
    }
    return null;
  }

  async register(registerDto: RegisterDto, ipAddress?: string, userAgent?: string): Promise<AuthResponse> {
    const { email, password, firstName, lastName } = registerDto;

    // Check if user already exists
    const existingUser = await this.userService.findByEmail(email);
    if (existingUser) {
      await this.auditService.log({
        action: 'REGISTER_FAILED',
        email,
        ipAddress,
        userAgent,
        success: false,
        errorMessage: 'Email already exists'
      });
      throw new ConflictException('User already exists');
    }

    // Validate password strength
    this.passwordService.validatePasswordStrength(password);

    // Hash password with Argon2
    const hashedPassword = await argon2.hash(password);

    // Create user with profile
    const user = await this.userService.create({
      email,
      password: hashedPassword,
      profile: {
        firstName,
        lastName,
      },
    });

    // Assign default student role
    await this.userService.assignRole(user.id, 'STUDENT');

    // Generate email verification token
    await this.userService.generateEmailVerification(user.id);

    // Log successful registration
    await this.auditService.log({
      action: 'REGISTER_SUCCESS',
      userId: user.id,
      ipAddress,
      userAgent,
      success: true
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, ipAddress, userAgent);

    return {
      user: {
        id: user.id,
        email: user.email,
        isVerified: user.isVerified,
        mfaEnabled: user.mfaEnabled,
        profile: user.profile,
      },
      ...tokens,
    };
  }

  async login(loginDto: LoginDto, ipAddress?: string, userAgent?: string): Promise<AuthResponse> {
    const { email, password, mfaCode } = loginDto;

    const user = await this.userService.findByEmail(email, {
      include: { 
        profile: true,
        userRoles: {
          include: {
            role: true
          }
        }
      },
    }) as any;

    if (!user) {
      await this.auditService.log({
        action: 'LOGIN_FAILED',
        email,
        ipAddress,
        userAgent,
        success: false,
        errorMessage: 'User not found'
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      await this.auditService.log({
        action: 'LOGIN_FAILED',
        userId: user.id,
        ipAddress,
        userAgent,
        success: false,
        errorMessage: 'Account locked'
      });
      throw new ForbiddenException('Account is temporarily locked');
    }

    // Verify password
    const isPasswordValid = await argon2.verify(user.password, password);
    if (!isPasswordValid) {
      await this.handleFailedLogin(user.id, ipAddress, userAgent);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is active
    if (!user.isActive) {
      await this.auditService.log({
        action: 'LOGIN_FAILED',
        userId: user.id,
        ipAddress,
        userAgent,
        success: false,
        errorMessage: 'Account deactivated'
      });
      throw new ForbiddenException('Account is deactivated');
    }

    // Verify MFA if enabled
    if (user.mfaEnabled) {
      if (!mfaCode) {
        throw new UnauthorizedException('MFA code required');
      }
      
      const isMfaValid = await this.mfaService.verifyMfaCode(user.id, mfaCode);
      if (!isMfaValid) {
        await this.auditService.log({
          action: 'MFA_FAILED',
          userId: user.id,
          ipAddress,
          userAgent,
          success: false
        });
        throw new UnauthorizedException('Invalid MFA code');
      }
    }

    // Reset login attempts and update last login
    await this.userService.updateLoginSuccess(user.id);

    // Log successful login
    await this.auditService.log({
      action: 'LOGIN_SUCCESS',
      userId: user.id,
      ipAddress,
      userAgent,
      success: true
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id, user.email, ipAddress, userAgent);

    return {
      user: {
        id: user.id,
        email: user.email,
        isVerified: user.isVerified,
        mfaEnabled: user.mfaEnabled,
        profile: user.profile,
        roles: user.userRoles?.map(ur => ({
          id: ur.role.id,
          name: ur.role.name,
          permissions: ur.role.permissions || []
        })) || []
      },
      ...tokens,
    };
  }

  async setupMfa(userId: string): Promise<MfaSetupResponse> {
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (user.mfaEnabled) {
      throw new BadRequestException('MFA is already enabled');
    }

    const secret = speakeasy.generateSecret({
      name: `UMS - ${user.email}`,
      issuer: 'University Management System'
    });

    // Store the secret temporarily (not activated until verified)
    await this.userService.updateMfaSecret(userId, secret.base32);

    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

    return {
      secret: secret.base32,
      qrCode: qrCodeUrl,
      backupCodes: await this.mfaService.generateBackupCodes(userId)
    };
  }

  async enableMfa(userId: string, enableMfaDto: EnableMfaDto): Promise<{ success: boolean }> {
    const { mfaCode } = enableMfaDto;
    
    const isValid = await this.mfaService.verifyMfaCode(userId, mfaCode);
    if (!isValid) {
      throw new UnauthorizedException('Invalid MFA code');
    }

    await this.userService.enableMfa(userId);
    
    await this.auditService.log({
      action: 'MFA_ENABLED',
      userId,
      success: true
    });

    return { success: true };
  }

  async disableMfa(userId: string, verifyMfaDto: VerifyMfaDto): Promise<{ success: boolean }> {
    const { mfaCode } = verifyMfaDto;
    
    const isValid = await this.mfaService.verifyMfaCode(userId, mfaCode);
    if (!isValid) {
      throw new UnauthorizedException('Invalid MFA code');
    }

    await this.userService.disableMfa(userId);
    
    await this.auditService.log({
      action: 'MFA_DISABLED',
      userId,
      success: true
    });

    return { success: true };
  }

  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<{ success: boolean }> {
    const { currentPassword, newPassword } = changePasswordDto;
    
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await argon2.verify(user.password, currentPassword);
    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Validate new password strength
    this.passwordService.validatePasswordStrength(newPassword);

    // Hash new password
    const hashedPassword = await argon2.hash(newPassword);
    
    // Update password
    await this.userService.updatePassword(userId, hashedPassword);

    await this.auditService.log({
      action: 'PASSWORD_CHANGED',
      userId,
      success: true
    });

    return { success: true };
  }

  async forgotPassword(forgotPasswordDto: ForgotPasswordDto): Promise<{ success: boolean }> {
    const { email } = forgotPasswordDto;
    
    const user = await this.userService.findByEmail(email);
    if (!user) {
      // Don't reveal if email exists
      return { success: true };
    }

    await this.userService.generatePasswordReset(user.id);
    
    await this.auditService.log({
      action: 'PASSWORD_RESET_REQUESTED',
      userId: user.id,
      success: true
    });

    return { success: true };
  }

  async resetPassword(resetPasswordDto: ResetPasswordDto): Promise<{ success: boolean }> {
    const { token, newPassword } = resetPasswordDto;
    
    const resetRecord = await this.userService.validatePasswordResetToken(token);
    if (!resetRecord) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Validate password strength
    this.passwordService.validatePasswordStrength(newPassword);

    // Hash new password
    const hashedPassword = await argon2.hash(newPassword);
    
    // Update password and mark reset as used
    await this.userService.resetPassword(resetRecord.userId, hashedPassword, token);

    await this.auditService.log({
      action: 'PASSWORD_RESET_COMPLETED',
      userId: resetRecord.userId,
      success: true
    });

    return { success: true };
  }

  async refreshTokens(refreshTokenDto: RefreshTokenDto, ipAddress?: string, userAgent?: string): Promise<AuthResponse> {
    const { refreshToken } = refreshTokenDto;
    
    try {
      const payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.userService.findById(payload.sub, {
        include: { 
          profile: true,
          userRoles: {
            include: {
              role: true
            }
          }
        },
      }) as any;

      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Verify refresh token is stored and active
      const isValidRefreshToken = await this.userService.validateRefreshToken(
        user.id,
        refreshToken,
      );

      if (!isValidRefreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Revoke old refresh token
      await this.userService.revokeRefreshToken(user.id, refreshToken);

      // Generate new tokens
      const tokens = await this.generateTokens(user.id, user.email, ipAddress, userAgent);

      return {
        user: {
          id: user.id,
          email: user.email,
          isVerified: user.isVerified,
          mfaEnabled: user.mfaEnabled,
          profile: user.profile,
          roles: user.userRoles?.map(ur => ({
            id: ur.role.id,
            name: ur.role.name,
            permissions: ur.role.permissions || []
          })) || []
        },
        ...tokens,
      };
    } catch (error) {
      await this.auditService.log({
        action: 'TOKEN_REFRESH_FAILED',
        ipAddress,
        userAgent,
        success: false,
        errorMessage: error.message
      });
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, refreshToken: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.userService.revokeRefreshToken(userId, refreshToken);
    
    await this.auditService.log({
      action: 'LOGOUT',
      userId,
      ipAddress,
      userAgent,
      success: true
    });
  }

  async logoutAll(userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    await this.userService.revokeAllRefreshTokens(userId);
    
    await this.auditService.log({
      action: 'LOGOUT_ALL',
      userId,
      ipAddress,
      userAgent,
      success: true
    });
  }

  private async generateTokens(userId: string, email: string, ipAddress?: string, userAgent?: string) {
    const payload = { sub: userId, email };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: this.configService.get('JWT_EXPIRES_IN', '15m'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
      }),
    ]);

    // Store refresh token in database
    await this.userService.storeRefreshToken(userId, refreshToken, ipAddress, userAgent);

    return {
      accessToken,
      refreshToken,
    };
  }

  private async handleFailedLogin(userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    const updatedUser = await this.userService.incrementLoginAttempts(userId);
    
    await this.auditService.log({
      action: 'LOGIN_FAILED',
      userId,
      ipAddress,
      userAgent,
      success: false,
      errorMessage: 'Invalid password'
    });

    // Lock account after 5 failed attempts
    if (updatedUser.loginAttempts >= 5) {
      await this.userService.lockAccount(userId);
      
      await this.auditService.log({
        action: 'ACCOUNT_LOCKED',
        userId,
        ipAddress,
        userAgent,
        success: true
      });
    }
  }
}