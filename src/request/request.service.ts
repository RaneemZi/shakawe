import { ConflictException, Injectable } from '@nestjs/common';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { PrismaService } from '../prisma/prisma.service';
import { AdminResponseRequestDto } from './dto/admin-response-request.dto';
import { Prisma } from '../generated/prisma/client';
import { RequestStatus, RequestType } from '../generated/prisma/enums';
import { ListRequestQueryDto } from './dto/list-request-quary.dto';

const requestSelect = {
  id: true,
  title: true,
  type: true,
  details: true,
  status: true,
  adminResponse: true,
  section: {
    select: { id: true, name: true },
  },
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.RequestSelect;

@Injectable()
export class RequestService {
  constructor(private readonly prisma: PrismaService) {}
  create(dto: CreateRequestDto, userId: number) {
    const { title, type, details, sectionId } = dto;
    return this.prisma.request.create({
      data: {
        title,
        type,
        details,
        section: { connect: { id: sectionId } },
        employee: { connect: { userId } },
      },
      select: requestSelect,
    });
  }

  findAll(query: ListRequestQueryDto) {
    const { title, sectionName, type, status } = query;
    const where: Prisma.RequestWhereInput = {};

    if (title) {
      where.title = { contains: title, mode: 'insensitive' };
    }

    if (sectionName) {
      where.section = {
        name: { contains: sectionName, mode: 'insensitive' },
      };
    }

    if (type) where.type = type;
    if (status) where.status = status;

    return this.prisma.request.findMany({
      where,
      orderBy: { id: 'asc' },
      skip: ((query.page ?? 1) - 1) * (query.limit ?? 10),
      take: query.limit ?? 10,
      select: requestSelect,
    });
      
  }

  findMine(query: ListRequestQueryDto, userId: number) {
    const { title, sectionName, type, status } = query;
    const where: Prisma.RequestWhereInput = {
      employee: { userId },
    };

    if (title) {
      where.title = { contains: title, mode: 'insensitive' };
    }

    if (sectionName) {
      where.section = {
        name: { contains: sectionName, mode: 'insensitive' },
      };
    }

    if (type) where.type = type;
    if (status) where.status = status;
    return this.prisma.request.findMany({
      where,
      orderBy: { id: 'asc' },
      skip: ((query.page ?? 1) - 1) * (query.limit ?? 10),
      take: query.limit ?? 10,
      select: requestSelect,
    });
  }

  findOne(id: number) {
    return this.prisma.request.findUniqueOrThrow({
      where: { id },
      select: requestSelect,
    });
  }

  async complaintsReports() {
    const complaints = { type: RequestType.COMPLAINT };
    const [statusCounts, sections] = await this.prisma.$transaction(
      [
        this.prisma.request.groupBy({
          by: ['status'],
          where: complaints,
          _count: { _all: true },
        }),
        this.prisma.section.findMany({
          orderBy: { id: 'asc' },
          select: {
            id: true,
            name: true,
            _count: { select: { requests: { where: complaints } } },
          },
        }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
    const countsByStatus = new Map(
      statusCounts.map(({ status, _count }) => [status, _count._all]),
    );

    return {
      byStatus: Object.values(RequestStatus).map((status) => ({
        status,
        count: countsByStatus.get(status) ?? 0,
      })),
      bySection: sections.map(({ id, name, _count }) => ({
        sectionId: id,
        sectionName: name,
        count: _count.requests,
      })),
    };
  }

  updateMine(id: number, updateRequestDto: UpdateRequestDto, userId: number) {
    return this.changeNewRequest(id, userId, (where) =>
      this.prisma.request.update({
        where,
        data: updateRequestDto,
        select: requestSelect,
      }),
    );
  }

  updateStatus(id: number, dto: AdminResponseRequestDto) {
    const { status, adminResponse } = dto;
    return this.prisma.request.update({
      where: { id },
      data: { status, adminResponse },
      select: requestSelect,
    });
  }

  async suggestionsReports() {
    const suggestions = { type: RequestType.SUGGESTION };
    const [statusCounts, sections] = await this.prisma.$transaction(
      [
        this.prisma.request.groupBy({
          by: ['status'],
          where: suggestions,
          _count: { _all: true },
        }),
        this.prisma.section.findMany({
          orderBy: { id: 'asc' },
          select: {
            id: true,
            name: true,
            _count: { select: { requests: { where: suggestions } } },
          },
        }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
    const countsByStatus = new Map(
      statusCounts.map(({ status, _count }) => [status, _count._all]),
    );

    return {
      byStatus: Object.values(RequestStatus).map((status) => ({
        status,
        count: countsByStatus.get(status) ?? 0,
      })),
      bySection: sections.map(({ id, name, _count }) => ({
        sectionId: id,
        sectionName: name,
        count: _count.requests,
      })),
    };
  }

  remove(id: number, userId: number) {
    return this.changeNewRequest(id, userId, (where) =>
      this.prisma.request.delete({ where }),
    );
  }



  private async changeNewRequest<T>(
    id: number,
    userId: number,
    change: (where: Prisma.RequestWhereUniqueInput) => Promise<T>,
  ): Promise<T> {
    const ownedRequest = { id, employee: { userId } };

    try {
      return await change({ ...ownedRequest, status: RequestStatus.NEW });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        const request = await this.prisma.request.findUnique({
          where: ownedRequest,
          select: { status: true },
        });

        if (request && request.status !== RequestStatus.NEW) {
          throw new ConflictException(
            'Only requests with NEW status can be updated or deleted',
          );
        }
      }

      throw error;
    }
  }
}
