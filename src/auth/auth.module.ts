import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AccessTokenModule } from '../access-token/access-token.module';
import { UserModule } from '../user/user.module';
import { PrismaModule } from '../prisma/prisma.module';



@Module({
  imports: [AccessTokenModule, UserModule, PrismaModule],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService]

})
export class AuthModule {}
