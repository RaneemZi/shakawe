import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { signupDto } from './dto/signup-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  private readonly logger = new Logger(AuthService.name);

  async signUp(dto: signupDto) {
    const { email, password, firstname, lastname } = dto;
    const hashedpassword = await argon2.hash(password);
    return await this.prisma.user.create({
      data: {
        email,
        password: hashedpassword,
        employee: {
          create: {
            firstName: firstname,
            lastName: lastname,
          },
        },
      },

      select: {
        id: true,
        email: true,
        role: true,
        employee: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            createdAt: true,
            updatedAt: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async login(dto: LoginDto, userAgent: string) {
    const user = await this.userService.findCredentialsByEmail(dto.email);
    if (!user || !(await argon2.verify(user.password, dto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      jti: randomUUID(),
    });
    this.logger.log(
      `User ${user.id} logged in successfully | User-Agent: ${userAgent}`,
    );
    return { accessToken };
  }

  async logout(jti: string, expiresAt: Date): Promise<void> {
    await this.prisma.revokedToken.upsert({
      where: { jti },
      create: { jti, expiresAt },
      update: {},
    });
  }

  async me(userId: number) {
    const user = await this.userService.findOne(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }
}
