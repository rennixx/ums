import { IsEmail, IsString, MinLength, IsOptional, Matches, IsStrongPassword } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user@university.edu' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ example: '123456', required: false, description: 'MFA code if enabled' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{6}$/, { message: 'MFA code must be 6 digits' })
  mfaCode?: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'user@university.edu' })
  @IsEmail()
  email: string;

  @ApiProperty({ 
    example: 'SecurePass123!',
    description: 'Password must be at least 8 characters with uppercase, lowercase, number and special character'
  })
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1
  })
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  @MinLength(2)
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @MinLength(2)
  lastName: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  refreshToken: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'currentPassword123' })
  @IsString()
  currentPassword: string;

  @ApiProperty({ 
    example: 'NewSecurePass123!',
    description: 'New password must be at least 8 characters with uppercase, lowercase, number and special character'
  })
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1
  })
  newPassword: string;
}

export class EnableMfaDto {
  @ApiProperty({ example: '123456', description: 'MFA code from authenticator app' })
  @IsString()
  @Matches(/^\d{6}$/, { message: 'MFA code must be 6 digits' })
  mfaCode: string;
}

export class VerifyMfaDto {
  @ApiProperty({ example: '123456', description: 'MFA code from authenticator app' })
  @IsString()
  @Matches(/^\d{6}$/, { message: 'MFA code must be 6 digits' })
  mfaCode: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'user@university.edu' })
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'reset-token-from-email' })
  @IsString()
  token: string;

  @ApiProperty({ 
    example: 'NewSecurePass123!',
    description: 'New password must be at least 8 characters with uppercase, lowercase, number and special character'
  })
  @IsStrongPassword({
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1
  })
  newPassword: string;
}