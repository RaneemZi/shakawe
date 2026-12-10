import { Module } from '@nestjs/common';
import { SectionService } from './section.service';
import { SectionController } from './section.controller';
import { AccessTokenModule } from '../access-token/access-token.module';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule, AccessTokenModule],
  controllers: [SectionController],
  providers: [SectionService],
})
export class SectionModule {}
