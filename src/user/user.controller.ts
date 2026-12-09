import { ApiBearerAuth } from '@nestjs/swagger';
import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  UseGuards,
  ForbiddenException,
  ParseIntPipe,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import type { AuthenticatedRequest } from '../common/guards/jwt-auth.guard';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Req } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';

@ApiBearerAuth()
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe, PositiveIdPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    if (request.user.sub !== id) {
      throw new ForbiddenException('You can only view your own account');
    }
    return this.userService.findOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe, PositiveIdPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @Req() request: AuthenticatedRequest,
  ) {
    if (request.user.sub !== id) {
      throw new ForbiddenException('You can only update your own account');
    }
    return this.userService.update(id, updateUserDto);
  }
}
