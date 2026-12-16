import { Module } from '@nestjs/common';
import { APP_FILTER , APP_INTERCEPTOR} from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { AccessTokenModule } from './access-token/access-token.module';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';
import { EmployeeModule } from './employee/employee.module';
import { RequestModule } from './request/request.module';
import { SectionModule } from './section/section.module';
import { TransformResponseInterceptor } from './common/Interceptor/transform-response.interceptor';
import { MiddlewareConsumer, NestModule } from '@nestjs/common';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
@Module({
  imports: [UserModule, AuthModule, AccessTokenModule, EmployeeModule, RequestModule, SectionModule],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: TransformResponseInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('{*splat}');
  }
}