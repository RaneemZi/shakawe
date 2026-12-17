import { HttpStatus, Injectable, NestInterceptor } from '@nestjs/common';
import type { CallHandler, ExecutionContext } from '@nestjs/common';
import type { Response } from 'express';
import { map } from 'rxjs/operators';

@Injectable()
export class TransformResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((data) => {
        if (response.statusCode === HttpStatus.NO_CONTENT) {
          return undefined;
        }
        return {
          success: true,
          statusCode: response.statusCode,
          data,
          message: null,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
