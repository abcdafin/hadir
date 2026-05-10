import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LeaveStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LeaveService {
  constructor(private prisma: PrismaService) {}

  async request(employeeId: number, data: { type: string; startDate: string; endDate: string; reason: string }) {
    await this.assertActiveEmployee(employeeId);

    const start = new Date(data.startDate);
    const end = new Date(data.endDate);

    if (end < start) {
      throw new BadRequestException('Tanggal selesai harus setelah tanggal mulai');
    }

    return this.prisma.leave.create({
      data: {
        employeeId,
        type: data.type as any,
        startDate: start,
        endDate: end,
        reason: data.reason,
      },
      include: {
        employee: { select: { id: true, fullName: true, nip: true, department: true } },
      },
    });
  }

  async getMyLeaves(employeeId: number) {
    await this.assertActiveEmployee(employeeId);
    return this.prisma.leave.findMany({
      where: { employeeId },
      include: {
        employee: { select: { id: true, fullName: true, nip: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAll(params: { status?: string; page?: number; limit?: number }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 10;
    const skip = (page - 1) * limit;
    const where: Prisma.LeaveWhereInput = {};

    if (params.status) {
      where.status = params.status as LeaveStatus;
    }

    const [leaves, total] = await Promise.all([
      this.prisma.leave.findMany({
        where,
        include: {
          employee: { select: { id: true, fullName: true, nip: true, department: true } },
          reviewer: { select: { id: true, email: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.leave.count({ where }),
    ]);

    return {
      data: leaves,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async review(id: number, status: LeaveStatus, reviewerId: number) {
    const leave = await this.prisma.leave.findUnique({ where: { id } });
    if (!leave) throw new NotFoundException('Pengajuan cuti tidak ditemukan');

    if (leave.status !== 'PENDING') {
      throw new BadRequestException('Pengajuan ini sudah diproses');
    }

    return this.prisma.leave.update({
      where: { id },
      data: { status, reviewedBy: reviewerId },
      include: {
        employee: { select: { id: true, fullName: true, nip: true, department: true } },
        reviewer: { select: { id: true, email: true } },
      },
    });
  }

  private async assertActiveEmployee(employeeId: number) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: { isActive: true },
    });
    if (!employee) throw new BadRequestException('Profil karyawan tidak ditemukan');
    if (!employee.isActive) throw new ForbiddenException('Akun karyawan nonaktif');
  }
}
