import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../../user/user.service';
import { JwtPayload } from '../interfaces/auth.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.userService.findById(payload.sub, {
      include: {
        profile: true,
        userRoles: {
          include: {
            role: true
          }
        }
      }
    }) as any;

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    // Return user object that will be attached to request
    return {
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
    };
  }
}