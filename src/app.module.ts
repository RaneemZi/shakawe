import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { AccessTokenModule } from './access-token/access-token.module';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter';
import { EmployeeModule } from './employee/employee.module';
import { RequestModule } from './request/request.module';
import { SectionModule } from './section/section.module';

@Module({
  imports: [UserModule, AuthModule, AccessTokenModule, EmployeeModule, RequestModule, SectionModule],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_FILTER, useClass: PrismaExceptionFilter },
  ],
})
export class AppModule {}
