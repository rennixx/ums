import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
import rateLimit from 'express-rate-limit';

@Injectable()
export class SecurityMiddleware implements NestMiddleware {
  constructor(private configService: ConfigService) {}

  use(req: Request, res: Response, next: NextFunction) {
    // Security headers
    this.setSecurityHeaders(res);
    
    // CSRF protection for state-changing operations
    this.validateCsrfToken(req);
    
    next();
  }

  private setSecurityHeaders(res: Response): void {
    // Prevent clickjacking
    res.setHeader('X-Frame-Options', 'DENY');
    
    // Prevent MIME type sniffing
    res.setHeader('X-Content-Type-Options', 'nosniff');
    
    // XSS protection
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // Referrer policy
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    
    // Content Security Policy
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:;"
    );
    
    // Strict Transport Security (HTTPS only)
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
  }

  private validateCsrfToken(req: Request): void {
    const exemptMethods = ['GET', 'HEAD', 'OPTIONS'];
    const exemptPaths = ['/api/v1/auth/login', '/api/v1/auth/register'];
    
    if (exemptMethods.includes(req.method) || exemptPaths.includes(req.path)) {
      return;
    }

    const csrfToken = req.headers['x-csrf-token'] as string;
    const sessionToken = req.headers['x-session-token'] as string;

    if (!csrfToken || !sessionToken) {
      throw new UnauthorizedException('CSRF token required');
    }

    // Validate CSRF token (implementation depends on your CSRF strategy)
    if (!this.isValidCsrfToken(csrfToken, sessionToken)) {
      throw new UnauthorizedException('Invalid CSRF token');
    }
  }

  private isValidCsrfToken(csrfToken: string, sessionToken: string): boolean {
    // Implement your CSRF validation logic
    // This is a simplified example
    return csrfToken.length > 0 && sessionToken.length > 0;
  }
}

// Rate limiting configurations
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs for auth endpoints
  message: {
    error: 'Too many authentication attempts',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Skip successful requests
  skipSuccessfulRequests: true,
});

export const generalRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    error: 'Too many requests',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const strictRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // Limit each IP to 10 requests per minute for sensitive endpoints
  message: {
    error: 'Rate limit exceeded for sensitive operation',
    retryAfter: '1 minute'
  },
  standardHeaders: true,
  legacyHeaders: false,
});