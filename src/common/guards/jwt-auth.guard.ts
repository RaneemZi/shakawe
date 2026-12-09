import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service';

type AccessTokenPayload = {
  sub: number;
  jti: string;
  exp: number;
};

export type AuthenticatedRequest = Request & { user: AccessTokenPayload };

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const match = /^Bearer\s+(\S+)$/i.exec(request.headers.authorization ?? '');

    if (!match) {
      throw new UnauthorizedException('Bearer token required');
    }

    
    const payload = await this.jwtService
      .verifyAsync<{ sub: number;
                     jti: string;
                     exp: number}>
       (match[1])
      .catch(() => {
        throw new UnauthorizedException('Invalid or expired token');
      });

    if (!Number.isInteger(payload.sub) || payload.sub <= 0) {
      throw new UnauthorizedException('Invalid token subject');
    }

    const revokedToken = await this.prisma.revokedToken.findUnique({
      where: { jti: payload.jti },
      select: { jti: true },
});

if (revokedToken) {
  throw new UnauthorizedException('Token has been revoked');
}

request.user = payload;
return true;
  }
}
