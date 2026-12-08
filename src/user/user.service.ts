import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    const hashedPassword = await argon2.hash(createUserDto.password);
    return this.prisma.user.create({
      data: {
        ...createUserDto,
        password: hashedPassword,
      },
      select: { id: true, username: true },
    });
  }

  findAll() {
    return this.prisma.user.findMany({
      orderBy:{ id: 'asc'},
      select: { id: true, username: true },
    });
  }

  findOne(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      select: { id: true, username: true }, 
    });
  }


  async update(id: number, dto: UpdateUserDto) {
  const { password, ...data } = dto;

  return this.prisma.user.update({
    where: { id },
    data: {
      ...data,
      ...(password !== undefined
        ? { password: await argon2.hash(password) }
        : {}),
    },
    select: { id: true, username: true },
  });
}

  remove(id: number) {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  findCredentialsByUsername(username: string) {
    return this.prisma.user.findUnique({
      where: { username },
      select: { id: true, username: true, password: true },
    });
  }
}
