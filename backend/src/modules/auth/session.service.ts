import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

export interface SessionData {
  userId: string;
  email: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
  lastAccessedAt: Date;
  isActive: boolean;
}

@Injectable()
export class SessionService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async createSession(sessionId: string, data: Partial<SessionData>): Promise<void> {
    const sessionData: SessionData = {
      ...data,
      createdAt: new Date(),
      lastAccessedAt: new Date(),
      isActive: true,
    } as SessionData;

    // Store session for 7 days (refresh token lifetime)
    await this.cacheManager.set(
      `session:${sessionId}`,
      sessionData,
      7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    );

    // Track user sessions
    const userSessions = await this.getUserSessions(data.userId!);
    userSessions.push(sessionId);
    
    await this.cacheManager.set(
      `user_sessions:${data.userId}`,
      userSessions,
      7 * 24 * 60 * 60 * 1000
    );
  }

  async getSession(sessionId: string): Promise<SessionData | null> {
    return this.cacheManager.get(`session:${sessionId}`);
  }

  async updateSessionAccess(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (session) {
      session.lastAccessedAt = new Date();
      await this.cacheManager.set(`session:${sessionId}`, session);
    }
  }

  async revokeSession(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (session) {
      // Remove from user sessions list
      const userSessions = await this.getUserSessions(session.userId);
      const updatedSessions = userSessions.filter(id => id !== sessionId);
      await this.cacheManager.set(`user_sessions:${session.userId}`, updatedSessions);
    }

    await this.cacheManager.del(`session:${sessionId}`);
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    const sessionIds = await this.getUserSessions(userId);
    
    // Remove all sessions
    for (const sessionId of sessionIds) {
      await this.cacheManager.del(`session:${sessionId}`);
    }

    // Clear user sessions list
    await this.cacheManager.del(`user_sessions:${userId}`);
  }

  async getUserSessions(userId: string): Promise<string[]> {
    const sessions = await this.cacheManager.get<string[]>(`user_sessions:${userId}`);
    return sessions || [];
  }

  async getActiveUserSessions(userId: string): Promise<SessionData[]> {
    const sessionIds = await this.getUserSessions(userId);
    const sessions: SessionData[] = [];

    for (const sessionId of sessionIds) {
      const session = await this.getSession(sessionId);
      if (session && session.isActive) {
        sessions.push(session);
      }
    }

    return sessions;
  }

  async cleanupExpiredSessions(): Promise<void> {
    // This would typically be handled by Redis TTL
    // But we can implement manual cleanup if needed
    console.log('Cleaning up expired sessions...');
  }

  // Rate limiting helpers
  async incrementLoginAttempts(identifier: string): Promise<number> {
    const key = `login_attempts:${identifier}`;
    const attempts = await this.cacheManager.get<number>(key) || 0;
    const newAttempts = attempts + 1;
    
    // Store for 15 minutes
    await this.cacheManager.set(key, newAttempts, 15 * 60 * 1000);
    return newAttempts;
  }

  async getLoginAttempts(identifier: string): Promise<number> {
    return await this.cacheManager.get<number>(`login_attempts:${identifier}`) || 0;
  }

  async clearLoginAttempts(identifier: string): Promise<void> {
    await this.cacheManager.del(`login_attempts:${identifier}`);
  }

  // MFA session helpers
  async storeMfaChallenge(userId: string, challenge: any): Promise<void> {
    await this.cacheManager.set(
      `mfa_challenge:${userId}`,
      challenge,
      5 * 60 * 1000 // 5 minutes
    );
  }

  async getMfaChallenge(userId: string): Promise<any> {
    return this.cacheManager.get(`mfa_challenge:${userId}`);
  }

  async clearMfaChallenge(userId: string): Promise<void> {
    await this.cacheManager.del(`mfa_challenge:${userId}`);
  }
}