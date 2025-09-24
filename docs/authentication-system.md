# Authentication System Documentation

## Overview

The University Management System (UMS) authentication system provides enterprise-grade security with comprehensive user management, role-based access control (RBAC), multi-factor authentication (MFA), and session management capabilities.

## Features

### Core Authentication
- **User Registration & Login**: Secure user onboarding with email verification
- **JWT Token Management**: Access and refresh token rotation
- **Password Security**: Argon2 hashing with strength validation
- **Account Management**: Password changes, forgot/reset password flows

### Multi-Factor Authentication (MFA)
- **TOTP Support**: Time-based One-Time Password using authenticator apps
- **QR Code Generation**: Easy setup with mobile authenticator applications
- **Backup Codes**: Recovery codes for account access if device is lost
- **Flexible MFA**: Optional MFA that can be enabled/disabled by users

### Role-Based Access Control (RBAC)
- **Hierarchical Roles**: SUPER_ADMIN > ADMIN > FACULTY > STUDENT
- **Granular Permissions**: Resource-action based permission system
- **Permission Guards**: Automatic endpoint protection based on required permissions
- **Role Inheritance**: Higher roles inherit permissions from lower roles

### Session Management
- **Multi-Device Support**: Track sessions across multiple devices
- **Session Analytics**: Device info, IP addresses, location tracking
- **Selective Logout**: Revoke individual sessions or all sessions
- **Session Limits**: Configurable concurrent session limits per user

### Security Features
- **Rate Limiting**: Configurable rate limits for different endpoint types
- **Account Locking**: Temporary lockout after failed login attempts
- **Audit Logging**: Comprehensive audit trail for all authentication events
- **Security Headers**: OWASP recommended security headers
- **CSRF Protection**: Cross-Site Request Forgery protection for state-changing operations

## API Endpoints

### Public Endpoints

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "student@university.edu",
  "password": "SecurePass123!",
  "firstName": "John",
  "lastName": "Doe",
  "role": "STUDENT",
  "studentId": "STU2024001"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "student@university.edu",
    "firstName": "John",
    "lastName": "Doe",
    "role": "STUDENT",
    "isEmailVerified": false,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### POST /auth/login
Authenticate user and receive JWT tokens.

**Request Body:**
```json
{
  "email": "student@university.edu",
  "password": "SecurePass123!",
  "mfaCode": "123456" // Optional, required if MFA is enabled
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "student@university.edu",
    "firstName": "John",
    "lastName": "Doe",
    "role": "STUDENT",
    "permissions": ["course:read", "enrollment:write"],
    "isMfaEnabled": false,
    "lastLoginAt": "2024-01-01T00:00:00.000Z"
  },
  "expiresIn": 3600
}
```

#### POST /auth/refresh
Generate new access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST /auth/forgot-password
Request password reset email.

**Request Body:**
```json
{
  "email": "student@university.edu"
}
```

#### POST /auth/reset-password
Reset password using token from email.

**Request Body:**
```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePass123!",
  "confirmPassword": "NewSecurePass123!"
}
```

### Protected Endpoints (Requires Authentication)

#### GET /auth/profile
Get current user profile information.

**Headers:**
```
Authorization: Bearer <access-token>
```

#### POST /auth/logout
Logout from current session.

#### POST /auth/logout-all
Logout from all sessions across all devices.

#### POST /auth/change-password
Change user password.

**Request Body:**
```json
{
  "currentPassword": "CurrentPass123!",
  "newPassword": "NewSecurePass123!",
  "confirmPassword": "NewSecurePass123!"
}
```

#### GET /auth/sessions
Get all active sessions for the current user.

**Response:**
```json
{
  "sessions": [
    {
      "id": "session-uuid",
      "deviceInfo": "Chrome 120.0 on Windows 10",
      "ipAddress": "192.168.1.100",
      "location": "New York, US",
      "isCurrent": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "lastActivityAt": "2024-01-01T12:00:00.000Z"
    }
  ]
}
```

#### DELETE /auth/sessions/:sessionId
Revoke a specific session.

### Multi-Factor Authentication Endpoints

#### POST /auth/mfa/enable
Start MFA setup process.

**Response:**
```json
{
  "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...",
  "secret": "JBSWY3DPEHPK3PXP",
  "backupCodes": ["12345678", "87654321", ...],
  "setupUrl": "otpauth://totp/UMS:user@university.edu?secret=JBSWY3DPEHPK3PXP&issuer=UMS"
}
```

#### POST /auth/mfa/verify
Verify and activate MFA.

**Request Body:**
```json
{
  "code": "123456"
}
```

#### DELETE /auth/mfa/disable
Disable MFA for the account.

**Request Body:**
```json
{
  "password": "CurrentPassword123!"
}
```

### Admin Endpoints (Requires Admin Role)

#### GET /auth/users
Get all users (Admin/Super Admin only).

#### POST /auth/users/:userId/lock
Lock a user account.

#### POST /auth/users/:userId/unlock
Unlock a user account.

## Permission System

### Available Permissions

The system uses a resource:action format for permissions:

**User Management:**
- `user:read` - View user information
- `user:write` - Create/update users
- `user:delete` - Delete users

**Course Management:**
- `course:read` - View courses
- `course:write` - Create/update courses
- `course:delete` - Delete courses

**Enrollment Management:**
- `enrollment:read` - View enrollments
- `enrollment:write` - Create/update enrollments
- `enrollment:delete` - Delete enrollments

**Department Management:**
- `department:read` - View departments
- `department:write` - Create/update departments
- `department:delete` - Delete departments

**Grade Management:**
- `grade:read` - View grades
- `grade:write` - Create/update grades

**Announcement Management:**
- `announcement:read` - View announcements
- `announcement:write` - Create/update announcements
- `announcement:delete` - Delete announcements

**System Administration:**
- `system:admin` - Full system administration
- `audit:read` - View audit logs

### Role Definitions

#### STUDENT
**Permissions:**
- `course:read`
- `enrollment:read` (own enrollments)
- `grade:read` (own grades)
- `announcement:read`

**Description:** Basic user with read access to own academic information.

#### FACULTY
**Inherits:** All STUDENT permissions

**Additional Permissions:**
- `course:write` (assigned courses)
- `enrollment:write` (for assigned courses)
- `grade:write` (for assigned courses)
- `announcement:write` (for assigned courses)

**Description:** Academic staff with limited course and grade management capabilities.

#### ADMIN
**Inherits:** All FACULTY permissions

**Additional Permissions:**
- `user:read`
- `user:write`
- `course:write` (all courses)
- `course:delete`
- `department:read`
- `department:write`
- `enrollment:write` (all enrollments)
- `enrollment:delete`
- `announcement:write` (all announcements)
- `announcement:delete`

**Description:** Administrative staff with broad management capabilities.

#### SUPER_ADMIN
**Inherits:** All ADMIN permissions

**Additional Permissions:**
- `user:delete`
- `department:delete`
- `system:admin`
- `audit:read`

**Description:** Full system administrator with all capabilities.

## Usage Examples

### Using Roles and Permissions in Controllers

```typescript
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from '../shared/guards/roles.guard';
import { Roles } from '../shared/decorators/roles.decorator';
import { RequirePermissions } from '../shared/decorators/permissions.decorator';
import { UserRole, Permission } from '@prisma/client';

@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CourseController {
  
  @Get()
  @RequirePermissions(Permission.COURSE_READ)
  async getAllCourses() {
    // Any user with course:read permission can access
  }

  @Post()
  @Roles(UserRole.FACULTY, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.COURSE_WRITE)
  async createCourse() {
    // Only faculty and above with course:write permission
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @RequirePermissions(Permission.COURSE_DELETE)
  async deleteCourse() {
    // Only admin and above with course:delete permission
  }
}
```

### Frontend Authentication Usage

```typescript
// Login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@university.edu',
    password: 'password123'
  })
});

const { accessToken, refreshToken, user } = await loginResponse.json();

// Store tokens securely
localStorage.setItem('accessToken', accessToken);
localStorage.setItem('refreshToken', refreshToken);

// Make authenticated requests
const profileResponse = await fetch('/api/auth/profile', {
  headers: { 
    'Authorization': `Bearer ${accessToken}`,
    'X-CSRF-Token': csrfToken
  }
});
```

## Security Considerations

### Password Requirements
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character
- Cannot be a common password

### Rate Limiting
- Authentication endpoints: 5 requests per 15 minutes
- General endpoints: 100 requests per 15 minutes
- Sensitive operations: 10 requests per minute

### Session Security
- JWT tokens use RS256 algorithm
- Access tokens expire in 15 minutes
- Refresh tokens expire in 7 days
- Session tracking includes device fingerprinting
- Automatic logout on suspicious activity

### Account Security
- Account locked for 30 minutes after 5 failed login attempts
- Password reset tokens expire in 1 hour
- MFA backup codes are single-use
- All security events are logged for audit

### OWASP Compliance
- Implements OWASP authentication guidelines
- Protection against common vulnerabilities:
  - SQL Injection (via Prisma ORM)
  - XSS (via input validation and CSP headers)
  - CSRF (via CSRF tokens)
  - Clickjacking (via X-Frame-Options)
  - MIME sniffing (via X-Content-Type-Options)

## Configuration

### Environment Variables

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_REFRESH_EXPIRES_IN=7d

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/ums_db

# Redis (for sessions and caching)
REDIS_URL=redis://localhost:6379

# Email Configuration (for password reset)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# MFA Configuration
MFA_ISSUER=University Management System
MFA_SERVICE_NAME=UMS

# Security
BCRYPT_ROUNDS=12
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_DURATION=1800000  # 30 minutes in milliseconds
```

### Rate Limiting Configuration

```typescript
// In your module configuration
ThrottlerModule.forRoot({
  throttlers: [
    {
      name: 'auth',
      ttl: 15 * 60 * 1000, // 15 minutes
      limit: 5,
    },
    {
      name: 'general',
      ttl: 15 * 60 * 1000, // 15 minutes
      limit: 100,
    }
  ]
})
```

## Testing

The authentication system includes comprehensive test coverage:

- **Unit Tests**: Individual service and controller methods
- **Integration Tests**: End-to-end authentication flows
- **Security Tests**: Rate limiting, permission validation, security headers
- **Performance Tests**: Load testing for authentication endpoints

Run tests with:
```bash
# Unit tests
npm run test

# Integration tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Monitoring and Logging

### Audit Events
All authentication events are logged including:
- User login/logout
- Password changes
- MFA setup/disable
- Permission changes
- Failed authentication attempts
- Session management events

### Metrics to Monitor
- Authentication success/failure rates
- MFA adoption rates
- Session duration statistics
- Failed login attempt patterns
- Performance metrics for auth endpoints

### Alerts
Set up alerts for:
- Unusual login patterns
- High failure rates
- Multiple failed attempts from same IP
- MFA bypass attempts
- Permission escalation attempts

This comprehensive authentication system provides enterprise-grade security while maintaining ease of use for the University Management System.