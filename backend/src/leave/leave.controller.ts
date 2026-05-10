import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { LeaveService } from './leave.service';
import { CreateLeaveDto } from './dto/create-leave.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { LeaveStatus } from '@prisma/client';

@Controller('leave')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LeaveController {
  constructor(
    private leaveService: LeaveService,
    private prisma: PrismaService,
  ) {}

  @Post()
  @Roles('EMPLOYEE')
  async request(@Req() req: AuthenticatedRequest, @Body() dto: CreateLeaveDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { employee: true },
    });
    if (!user?.employee) throw new BadRequestException('Profil karyawan tidak ditemukan');
    return this.leaveService.request(user.employee.id, dto);
  }

  @Get('my')
  @Roles('EMPLOYEE')
  async getMyLeaves(@Req() req: AuthenticatedRequest) {
    const user = await this.prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { employee: true },
    });
    if (!user?.employee) throw new BadRequestException('Profil karyawan tidak ditemukan');
    return this.leaveService.getMyLeaves(user.employee.id);
  }

  @Get()
  @Roles('ADMIN')
  async getAll(@Query('status') status?: string, @Query('page') page?: number, @Query('limit') limit?: number) {
    return this.leaveService.getAll({ status, page, limit });
  }

  @Patch(':id/approve')
  @Roles('ADMIN')
  async approve(@Param('id', ParseIntPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.leaveService.review(id, LeaveStatus.APPROVED, req.user.userId);
  }

  @Patch(':id/reject')
  @Roles('ADMIN')
  async reject(@Param('id', ParseIntPipe) id: number, @Req() req: AuthenticatedRequest) {
    return this.leaveService.review(id, LeaveStatus.REJECTED, req.user.userId);
  }
}
