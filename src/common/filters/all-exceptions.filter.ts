import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ConflictException,
  HttpException,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { ExceptionFilter } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import type { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);
  catch(exception: unknown, host: ArgumentsHost) {
    const originalException = exception;
    const response = host.switchToHttp().getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (
      exception instanceof Prisma.PrismaClientKnownRequestError ||
      exception instanceof Prisma.PrismaClientValidationError
    ) {
      exception = this.handlePrismaError(exception, host);
    }

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();

      const errorResponse = exception.getResponse();

      message =
        typeof errorResponse === 'string'
          ? errorResponse
          : ((errorResponse as { message?: string | string[] }).message ??
            exception.message);
    }

    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        originalException instanceof Error
          ? originalException.stack
          : String(originalException),
      );
    }

    return response.status(statusCode).json({
      success: false,
      statusCode,
      data: null,
      message,
      timestamp: new Date().toISOString(),
    });
  }
  private handlePrismaError(
    exception:
      Prisma.PrismaClientKnownRequestError | Prisma.PrismaClientValidationError,
    host: ArgumentsHost,
  ): HttpException {
    if (exception instanceof Prisma.PrismaClientValidationError) {
      return new BadRequestException(
        'Invalid data supplied for this operation',
      );
    }

    const adapterError = exception.meta?.driverAdapterError as
      { cause?: { constraint?: { index?: string } } } | undefined;
    const constraintIndex = adapterError?.cause?.constraint?.index;

    switch (exception.code) {
      case 'P2003': {
        if (constraintIndex === 'Request_employeeId_fkey') {
          return new ConflictException(
            'Cannot delete an employee with existing requests',
          );
        }

        const { method } = host.switchToHttp().getRequest<{ method: string }>();

        if (
          constraintIndex === 'Request_sectionId_fkey' &&
          method === 'PATCH'
        ) {
          return new NotFoundException('Section not found');
        }

        if (
          constraintIndex === 'Request_sectionId_fkey' &&
          method === 'DELETE'
        ) {
          return new ConflictException(
            'Cannot delete a section with existing requests',
          );
        }

        return new InternalServerErrorException();
      }

      case 'P2025':
        return new NotFoundException('The Requested Record Was Not Found');

      case 'P2002':
        return new ConflictException(
          constraintIndex === 'User_email_key'
            ? 'Email already exists'
            : 'A Record With This Unique Value Already Exists',
        );
      case 'P2020':
        return new BadRequestException(
          'The provided number is outside the allowed range',
        );

      default:
        return new InternalServerErrorException();
    }
  }
}
