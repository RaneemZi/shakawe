import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../../generated/prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError, Prisma.PrismaClientValidationError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(
    exception:
      Prisma.PrismaClientKnownRequestError | Prisma.PrismaClientValidationError,
    host: ArgumentsHost,
  ) {
    if (exception instanceof Prisma.PrismaClientValidationError) {
      return super.catch(
        new BadRequestException('Invalid data supplied for this operation'),
        host,
      );
    }

    const adapterError = exception.meta?.driverAdapterError as
      { cause?: { constraint?: { index?: string } } } | undefined;
    const constraintIndex = adapterError?.cause?.constraint?.index;

    switch (exception.code) {
      case 'P2003': {
        if (constraintIndex === 'Request_employeeId_fkey') {
          return super.catch(
            new ConflictException(
              'Cannot delete an employee with existing requests',
            ),
            host,
          );
        }

        const { method } = host.switchToHttp().getRequest<{ method: string }>();

        if (
          constraintIndex === 'Request_sectionId_fkey' &&
          method === 'PATCH'
        ) {
          return super.catch(new NotFoundException('Section not found'), host);
        }

        if (
          constraintIndex === 'Request_sectionId_fkey' &&
          method === 'DELETE'
        ) {
          return super.catch(
            new ConflictException(
              'Cannot delete a section with existing requests',
            ),
            host,
          );
        }

        return super.catch(exception, host);
      }

      case 'P2025':
        return super.catch(
          new NotFoundException('The Requested Record Was Not Found'),
          host,
        );

      case 'P2002':
        return super.catch(
          new ConflictException(
            constraintIndex === 'User_email_key'
              ? 'Email already exists'
              : 'A Record With This Unique Value Already Exists',
          ),
          host,
        );
      case 'P2020':
        return super.catch(
          new BadRequestException(
            'The provided number is outside the allowed range',
          ),
          host,
        );

      default:
        return super.catch(exception, host);
    }
  }
}
