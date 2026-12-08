import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { UserService } from '../user/user.service';
import { LoginDto } from './dto/create-auth.dto';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private userService: UserService, private jwtService: JwtService, private prisma: PrismaService) {}

  async signUp(dto: CreateUserDto ) {
    return await this.userService.create(dto);
  }

  async login(dto: LoginDto) {
    const user = await this.userService.findCredentialsByUsername(dto.username);
    if (!user || !(await argon2.verify(user.password, dto.password))) {
     throw new UnauthorizedException('Invalid username or password');
    }
   const accessToken = await this.jwtService.signAsync({
       sub: user.id,
      jti: randomUUID(),
      });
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
