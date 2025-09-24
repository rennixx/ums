import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ThrottlerModule } from '@nestjs/throttler';
const request = require('supertest');
import { AuthController } from '../auth.controller';
import { AuthService } from '../auth.service';
import { UserService } from '../../user/user.service';
import { PrismaService } from '../../../shared/services/prisma.service';
import { AuditService } from '../../audit/audit.service';
import { MfaService } from '../services/mfa.service';
import { SessionService } from '../services/session.service';
import { JwtStrategy } from '../strategies/jwt.strategy';
import { LocalStrategy } from '../strategies/local.strategy';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let authService: AuthService;
  let prismaService: PrismaService;
  let accessToken: string;
  let testUser: any;

  const mockUser = {
    email: 'test@university.edu',
    password: 'TestPassword123!',
    firstName: 'John',
    lastName: 'Doe',
    role: 'STUDENT',
    studentId: 'STU2024TEST',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.register({
          secret: process.env.JWT_SECRET || 'test-secret',
          signOptions: { expiresIn: '1d' },
        }),
        ThrottlerModule.forRoot({
          throttlers: [
            {
              ttl: 60000,
              limit: 10,
            },
          ],
        }),
      ],
      controllers: [AuthController],
      providers: [
        AuthService,
        UserService,
        PrismaService,
        AuditService,
        MfaService,
        SessionService,
        JwtStrategy,
        LocalStrategy,
        {
          provide: 'REDIS_CLIENT',
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
            del: jest.fn(),
            incr: jest.fn(),
            expire: jest.fn(),
          },
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    authService = moduleFixture.get<AuthService>(AuthService);
    prismaService = moduleFixture.get<PrismaService>(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    // Clean up test data
    if (testUser) {
      await prismaService.user.delete({
        where: { id: testUser.id },
      });
    }
    await app.close();
  });

  describe('/auth/register (POST)', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send(mockUser)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'User registered successfully');
      expect(response.body.user).toHaveProperty('email', mockUser.email);
      expect(response.body.user).toHaveProperty('role', mockUser.role);
      expect(response.body.user).not.toHaveProperty('password');

      testUser = response.body.user;
    });

    it('should fail to register with duplicate email', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send(mockUser)
        .expect(409);
    });

    it('should fail to register with invalid email', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          ...mockUser,
          email: 'invalid-email',
        })
        .expect(400);
    });

    it('should fail to register with weak password', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          ...mockUser,
          email: 'another@university.edu',
          password: '123',
        })
        .expect(400);
    });
  });

  describe('/auth/login (POST)', () => {
    it('should login successfully with valid credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: mockUser.email,
          password: mockUser.password,
        })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('email', mockUser.email);

      accessToken = response.body.accessToken;
    });

    it('should fail to login with invalid credentials', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: mockUser.email,
          password: 'wrong-password',
        })
        .expect(401);
    });

    it('should fail to login with non-existent user', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@university.edu',
          password: mockUser.password,
        })
        .expect(401);
    });

    it('should respect rate limiting', async () => {
      const promises = Array(6).fill(null).map(() =>
        request(app.getHttpServer())
          .post('/auth/login')
          .send({
            email: mockUser.email,
            password: 'wrong-password',
          })
      );

      const responses = await Promise.all(promises);
      const tooManyRequests = responses.some(response => response.status === 429);
      expect(tooManyRequests).toBe(true);
    });
  });

  describe('/auth/profile (GET)', () => {
    it('should get user profile with valid token', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('email', mockUser.email);
      expect(response.body).toHaveProperty('firstName', mockUser.firstName);
      expect(response.body).toHaveProperty('role', mockUser.role);
      expect(response.body).not.toHaveProperty('password');
    });

    it('should fail to get profile without token', async () => {
      await request(app.getHttpServer())
        .get('/auth/profile')
        .expect(401);
    });

    it('should fail to get profile with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('/auth/change-password (POST)', () => {
    const newPassword = 'NewTestPassword123!';

    it('should change password successfully', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          currentPassword: mockUser.password,
          newPassword: newPassword,
          confirmPassword: newPassword,
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Password changed successfully');
    });

    it('should fail to change password with wrong current password', async () => {
      await request(app.getHttpServer())
        .post('/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          currentPassword: 'wrong-password',
          newPassword: 'AnotherPassword123!',
          confirmPassword: 'AnotherPassword123!',
        })
        .expect(400);
    });

    it('should fail to change password with weak new password', async () => {
      await request(app.getHttpServer())
        .post('/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          currentPassword: newPassword,
          newPassword: '123',
          confirmPassword: '123',
        })
        .expect(400);
    });

    it('should fail to change password with mismatched confirmation', async () => {
      await request(app.getHttpServer())
        .post('/auth/change-password')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          currentPassword: newPassword,
          newPassword: 'AnotherPassword123!',
          confirmPassword: 'DifferentPassword123!',
        })
        .expect(400);
    });
  });

  describe('/auth/forgot-password (POST)', () => {
    it('should send password reset email for existing user', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({
          email: mockUser.email,
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'If the email exists, a reset link has been sent');
    });

    it('should return same response for non-existent user (security)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({
          email: 'nonexistent@university.edu',
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'If the email exists, a reset link has been sent');
    });

    it('should fail with invalid email format', async () => {
      await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({
          email: 'invalid-email',
        })
        .expect(400);
    });
  });

  describe('/auth/mfa/enable (POST)', () => {
    it('should setup MFA for authenticated user', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/mfa/enable')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('qrCode');
      expect(response.body).toHaveProperty('secret');
      expect(response.body).toHaveProperty('backupCodes');
      expect(response.body).toHaveProperty('setupUrl');
      expect(Array.isArray(response.body.backupCodes)).toBe(true);
      expect(response.body.backupCodes).toHaveLength(10);
    });

    it('should fail to setup MFA without authentication', async () => {
      await request(app.getHttpServer())
        .post('/auth/mfa/enable')
        .expect(401);
    });
  });

  describe('/auth/sessions (GET)', () => {
    it('should get active sessions for authenticated user', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/sessions')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('sessions');
      expect(Array.isArray(response.body.sessions)).toBe(true);
    });

    it('should fail to get sessions without authentication', async () => {
      await request(app.getHttpServer())
        .get('/auth/sessions')
        .expect(401);
    });
  });

  describe('/auth/logout (POST)', () => {
    it('should logout successfully', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Logout successful');
    });

    it('should fail to access protected routes after logout', async () => {
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(401);
    });
  });

  describe('Security Headers', () => {
    it('should include security headers in responses', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/profile')
        .expect(401);

      expect(response.headers).toHaveProperty('x-frame-options');
      expect(response.headers).toHaveProperty('x-content-type-options');
      expect(response.headers).toHaveProperty('x-xss-protection');
    });
  });

  describe('Input Validation', () => {
    it('should validate email format in registration', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          ...mockUser,
          email: 'invalid.email',
        })
        .expect(400);
    });

    it('should validate password strength in registration', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          ...mockUser,
          email: 'valid@university.edu',
          password: 'weak',
        })
        .expect(400);
    });

    it('should validate required fields in registration', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'incomplete@university.edu',
          // Missing required fields
        })
        .expect(400);
    });
  });

  describe('Admin Endpoints', () => {
    let adminToken: string;

    beforeAll(async () => {
      // Create admin user for testing
      const adminUser = {
        email: 'admin@university.edu',
        password: 'AdminPassword123!',
        firstName: 'Admin',
        lastName: 'User',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(adminUser);

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: adminUser.email,
          password: adminUser.password,
        });

      adminToken = loginResponse.body.accessToken;
    });

    it('should allow admin to get all users', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should prevent non-admin from accessing admin endpoints', async () => {
      // Create new regular user token
      const regularUser = {
        email: 'regular@university.edu',
        password: 'RegularPassword123!',
        firstName: 'Regular',
        lastName: 'User',
      };

      await request(app.getHttpServer())
        .post('/auth/register')
        .send(regularUser);

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: regularUser.email,
          password: regularUser.password,
        });

      await request(app.getHttpServer())
        .get('/auth/users')
        .set('Authorization', `Bearer ${loginResponse.body.accessToken}`)
        .expect(403);
    });
  });
});