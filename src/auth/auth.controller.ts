import { ApiBearerAuth } from '@nestjs/swagger';
import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login-auth.dto';
import { HttpCode, HttpStatus } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Req } from '@nestjs/common';
import type { AuthenticatedRequest } from '../common/guards/jwt-auth.guard';
import { signupDto } from './dto/signup-auth.dto';
import { UserAgent } from '../common/decorators/user-agent.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  signUp(@Body() signupDto: signupDto) {
    return this.authService.signUp(signupDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto,
  @UserAgent() userAgent: string) {
    return this.authService.login(loginDto, userAgent);
  }

  @Post('logout')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@HttpCode(HttpStatus.NO_CONTENT)
async logout(@Req() request: AuthenticatedRequest) {
  const { jti, exp } = request.user;
  await this.authService.logout(jti, new Date(exp * 1000));
}

  @Get('me')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  me(@Req() request: AuthenticatedRequest) {
    return this.authService.me(request.user.sub);
  }

}
