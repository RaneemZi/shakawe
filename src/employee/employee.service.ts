import { Injectable } from '@nestjs/common';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { signupDto } from '../auth/dto/signup-auth.dto';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '../generated/prisma/client';
import * as argon2 from 'argon2';

const employeeSelect = {
  id: true,
  firstName: true,
  lastName: true,
  user: {
    select: { email: true, role: true, createdAt: true, updatedAt: true },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.EmployeeSelect;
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
      select: employeeSelect,
    });
  }

  findOne(id: number) {
    return this.findEmployee({ id });
  }

  findMe(userId: number) {
    return this.findEmployee({ userId });
  }

  private findEmployee(where: Prisma.EmployeeWhereUniqueInput) {
    return this.prisma.employee.findUniqueOrThrow({
      where,
      select: employeeSelect,
    });
  }

  updateMe(userId: number, dto: UpdateEmployeeDto) {
    return this.updateEmployee({ userId }, dto);
  }

  updateById(id: number, dto: UpdateEmployeeDto) {
    return this.updateEmployee({ id }, dto);
  }

  private async updateEmployee(
    where: Prisma.EmployeeWhereUniqueInput,
    dto: UpdateEmployeeDto,
  ) {
    const { firstname, lastname, email, password } = dto;
    const passwordHash =
      password !== undefined ? await argon2.hash(password) : undefined;

    return this.prisma.employee.update({
      where,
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
      select: employeeSelect,
    });
  }

  async remove(id: number) {
    return this.prisma.$transaction(async (tx) => {
      const employee = await tx.employee.delete({
        where: { id },
        select: { id: true, userId: true },
      });

      await tx.user.delete({
        where: { id: employee.userId },
      });

      return { id: employee.id };
    });
  }
}
