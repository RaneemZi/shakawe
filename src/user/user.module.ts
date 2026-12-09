import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AccessTokenModule } from '../access-token/access-token.module';
import { RolesGuard } from '../common/guards/roles.guard';

@Module({
  imports: [PrismaModule,AccessTokenModule],
  controllers: [UserController],
  providers: [UserService, RolesGuard],
  exports: [UserService]
})
export class UserModule {}
