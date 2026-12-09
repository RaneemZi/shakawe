import { Injectable } from '@nestjs/common';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { signupDto } from '../auth/dto/signup-auth.dto';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';

@Injectable()
export class EmployeeService {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: signupDto) {
    return this.authService.signUp(dto);
  }

  findAll() {
    return this.prisma.employee.findMany({
      orderBy: { id: 'asc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        user: {
          select: { email: true, role: true },
        },
      },
    });
  }

  findOne(id: number, userId: number) {
    return this.prisma.employee.findUniqueOrThrow({
      where: { id, userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        user: {
          select: { email: true, role: true },
        },
      },
    });
  }

  async update(id: number, userId: number, dto: UpdateEmployeeDto) {
    const { firstname, lastname, email, password } = dto;
    const passwordHash =
      password !== undefined ? await argon2.hash(password) : undefined;

    return this.prisma.employee.update({
      where: { id, userId },
      data: {
        ...(firstname !== undefined ? { firstName: firstname } : {}),
        ...(lastname !== undefined ? { lastName: lastname } : {}),
        ...(email !== undefined || passwordHash !== undefined
          ? {
              user: {
                update: {
                  ...(email !== undefined ? { email } : {}),
                  ...(passwordHash !== undefined
                    ? { password: passwordHash }
                    : {}),
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        user: {
          select: { email: true, role: true },
        },
      },
    });
  }

  async remove(id: number, userId: number) {
    return this.prisma.$transaction(async (tx) => {
      const employee = await tx.employee.delete({
        where: { id, userId },
        select: { id: true, userId: true },
      });

      await tx.user.delete({
        where: { id: employee.userId },
      });

      return { id: employee.id };
    });
  }
}
