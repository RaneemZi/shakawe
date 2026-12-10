import { Module } from '@nestjs/common';
import { RequestService } from './request.service';
import { RequestController } from './request.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AccessTokenModule } from '../access-token/access-token.module';

@Module({
  imports: [PrismaModule, AccessTokenModule],
  controllers: [RequestController],
  providers: [RequestService],
})
export class RequestModule {}
