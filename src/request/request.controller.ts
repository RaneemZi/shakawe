import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  Req,
  DefaultValuePipe,
  Query,
} from '@nestjs/common';
import { RequestService } from './request.service';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { AdminResponseRequestDto } from './dto/admin-response-request.dto';
import { HttpCode, HttpStatus } from '@nestjs/common';
import { ApiNoContentResponse } from '@nestjs/swagger';
import { ListRequestQueryDto } from './dto/list-request-quary.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('request')
export class RequestController {
  constructor(private readonly requestService: RequestService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('EMPLOYEE')
  create(@Body() dto: CreateRequestDto, @Req() request: AuthenticatedRequest) {
    return this.requestService.create(dto, request.user.sub);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  findAll(@Query() query: ListRequestQueryDto) {
    return this.requestService.findAll(query);
  }

  @Get('mine')
  @UseGuards(RolesGuard)
  @Roles('EMPLOYEE')
  findMine(
    @Query() query: ListRequestQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.requestService.findMine(query, request.user.sub);
  }

  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @Get('complaints-reports')
  complaintsReports() {
    return this.requestService.complaintsReports();
  }

  
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @Get('suggestions-reports')
  suggestionsReports() {
    return this.requestService.suggestionsReports();
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  findOne(@Param('id', ParseIntPipe, PositiveIdPipe) id: number) {
    return this.requestService.findOne(id);
  }

  @Patch(':id')
  @ApiConflictResponse({ description: 'The request is no longer NEW' })
  @ApiNotFoundResponse({ description: 'Request not found' })
  @UseGuards(RolesGuard)
  @Roles('EMPLOYEE')
  update(
    @Param('id', ParseIntPipe, PositiveIdPipe) id: number,
    @Body() updateRequestDto: UpdateRequestDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.requestService.updateMine(
      id,
      updateRequestDto,
      request.user.sub,
    );
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  updateStatus(
    @Param('id', ParseIntPipe, PositiveIdPipe) id: number,
    @Body() dto: AdminResponseRequestDto,
  ) {
    return this.requestService.updateStatus(id, dto);
  }

  @Delete(':id')
  @ApiConflictResponse({ description: 'The request is no longer NEW' })
  @ApiNotFoundResponse({ description: 'Request not found' })
  @UseGuards(RolesGuard)
  @Roles('EMPLOYEE')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse({ description: 'Request deleted successfully' })
  async remove(
    @Param('id', ParseIntPipe, PositiveIdPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    await this.requestService.remove(id, request.user.sub);
  }
}
