import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Get,
  Delete,
  Param,
  UseInterceptors,
  ClassSerializerInterceptor,
  ValidationPipe,
  Headers,
  Patch,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
  ApiHeader,
  ApiParam,
} from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { Roles } from '../../shared/decorators/roles.decorator';
import { RequirePermissions } from '../../shared/decorators/permissions.decorator';
import { Ip } from '../../shared/decorators/ip.decorator';
import { GetUser } from '../../shared/decorators/get-user.decorator';
import {
  LoginDto,
  RegisterDto,
  RefreshTokenDto,
  ChangePasswordDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyMfaDto,
  EnableMfaDto,
} from './dto';
import { AuthResponse, MfaSetupResponse } from './interfaces/auth.interface';
import { UserRole, Permission } from '@prisma/client';

@ApiTags('auth')
@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @UseGuards(ThrottlerGuard)
  @ApiOperation({ summary: 'Register a new user account' })
  @ApiResponse({
    status: 201,
    description: 'User successfully registered',
    type: 'AuthResponse'
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid input data'
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Email already exists'
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests'
  })
  async register(
    @Body(ValidationPipe) registerDto: RegisterDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string
  ): Promise<AuthResponse> {
    return this.authService.register(registerDto, ipAddress, userAgent);
  }

  @Post('login')
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and get access tokens' })
  @ApiResponse({
    status: 200,
    description: 'User successfully authenticated',
    type: 'AuthResponse'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid credentials or MFA required'
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Account locked or deactivated'
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests'
  })
  async login(
    @Body(ValidationPipe) loginDto: LoginDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string
  ): Promise<AuthResponse> {
    return this.authService.login(loginDto, ipAddress, userAgent);
  }

  @Post('refresh')
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiResponse({
    status: 200,
    description: 'Tokens successfully refreshed',
    type: 'AuthResponse'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid refresh token'
  })
  async refreshTokens(
    @Body(ValidationPipe) refreshTokenDto: RefreshTokenDto,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string
  ): Promise<AuthResponse> {
    return this.authService.refreshTokens(refreshTokenDto, ipAddress, userAgent);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout user and invalidate refresh token' })
  @ApiResponse({
    status: 204,
    description: 'User successfully logged out'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or expired token'
  })
  async logout(
    @GetUser('id') userId: string,
    @Body() body: { refreshToken: string },
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string
  ): Promise<void> {
    return this.authService.logout(userId, body.refreshToken, ipAddress, userAgent);
  }

  @Post('logout-all')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout from all devices and invalidate all refresh tokens' })
  @ApiResponse({
    status: 204,
    description: 'User successfully logged out from all devices'
  })
  async logoutAll(
    @GetUser('id') userId: string,
    @Ip() ipAddress: string,
    @Headers('user-agent') userAgent: string
  ): Promise<void> {
    return this.authService.logoutAll(userId, ipAddress, userAgent);
  }

  @Get('mfa/setup')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Setup MFA for user account' })
  @ApiResponse({
    status: 200,
    description: 'MFA setup data returned',
    type: 'MfaSetupResponse'
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - MFA already enabled'
  })
  async setupMfa(@GetUser('id') userId: string): Promise<MfaSetupResponse> {
    return this.authService.setupMfa(userId);
  }

  @Post('mfa/enable')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Enable MFA for user account' })
  @ApiResponse({
    status: 200,
    description: 'MFA successfully enabled'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid MFA code'
  })
  async enableMfa(
    @GetUser('id') userId: string,
    @Body(ValidationPipe) enableMfaDto: EnableMfaDto
  ): Promise<{ success: boolean }> {
    return this.authService.enableMfa(userId, enableMfaDto);
  }

  @Post('mfa/disable')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Disable MFA for user account' })
  @ApiResponse({
    status: 200,
    description: 'MFA successfully disabled'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid MFA code'
  })
  async disableMfa(
    @GetUser('id') userId: string,
    @Body(ValidationPipe) verifyMfaDto: VerifyMfaDto
  ): Promise<{ success: boolean }> {
    return this.authService.disableMfa(userId, verifyMfaDto);
  }

  @Patch('password')
  @UseGuards(JwtAuthGuard, ThrottlerGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Change user password' })
  @ApiResponse({
    status: 200,
    description: 'Password successfully changed'
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Password validation failed'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Current password incorrect'
  })
  async changePassword(
    @GetUser('id') userId: string,
    @Body(ValidationPipe) changePasswordDto: ChangePasswordDto
  ): Promise<{ success: boolean }> {
    return this.authService.changePassword(userId, changePasswordDto);
  }

  @Post('forgot-password')
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset email' })
  @ApiResponse({
    status: 200,
    description: 'Password reset email sent (if email exists)'
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests'
  })
  async forgotPassword(
    @Body(ValidationPipe) forgotPasswordDto: ForgotPasswordDto
  ): Promise<{ success: boolean }> {
    return this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('reset-password')
  @UseGuards(ThrottlerGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reset password using reset token' })
  @ApiResponse({
    status: 200,
    description: 'Password successfully reset'
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid or expired token'
  })
  async resetPassword(
    @Body(ValidationPipe) resetPasswordDto: ResetPasswordDto
  ): Promise<{ success: boolean }> {
    return this.authService.resetPassword(resetPasswordDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile returned'
  })
  async getProfile(@GetUser() user: any) {
    return user;
  }

  @Get('sessions')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get active sessions for current user' })
  @ApiResponse({
    status: 200,
    description: 'Active sessions returned'
  })
  async getSessions(@GetUser('id') userId: string) {
    // Implementation would return active sessions
    return { message: 'Active sessions endpoint - implementation needed' };
  }
}