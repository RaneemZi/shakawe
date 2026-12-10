import { Injectable } from '@nestjs/common';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '../generated/prisma/client';

const sectionSelect = {
  id: true,
  name: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.SectionSelect;
@Injectable()
export class SectionService {

  constructor(private readonly prisma: PrismaService){}

  create(dto: CreateSectionDto) {
    return this.prisma.section.create({
      data: dto,
      select: sectionSelect,
    });
  }

  findAll() {
    return this.prisma.section.findMany({
      orderBy: {id: 'asc'},
      select: sectionSelect,
    });
  }

  findOne(id: number) {
    return this.prisma.section.findUniqueOrThrow({
      where: {id},
      select: sectionSelect,
    });
  }

  update(id: number, dto: UpdateSectionDto) {
    return this.prisma.section.update({
      where: {id},
      data: dto,
      select: sectionSelect,
    });
  }

  remove(id: number) {
    return this.prisma.section.delete({
      where: {id}
    })
  }
}
