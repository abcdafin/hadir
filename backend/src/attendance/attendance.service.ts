import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AttendanceStatus, Prisma, Role } from '@prisma/client';
import { basename, extname, resolve } from 'path';
import { existsSync, unlinkSync } from 'fs';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticatedUser } from '../auth/auth.types';
import { SettingsService } from '../settings/settings.service';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

@Injectable()
export class AttendanceService {
  constructor(
    private prisma: PrismaService,
    private settingsService: SettingsService,
  ) {}

  async checkIn(employeeId: number, photoUrl: string, notes?: string) {
    await this.assertActiveEmployee(employeeId);

    const today = this.getTodayDateOnly();
    const lateCheckInHour = await this.settingsService.getLateCheckInHour();

    try {
      return await this.prisma.$transaction(async (tx) => {
        const existing = await tx.attendance.findFirst({
          where: {
            employeeId,
            date: { gte: today, lt: new Date(today.getTime() + 86400000) },
          },
        });

        if (existing) {
          throw new BadRequestException('Anda sudah absen masuk hari ini');
        }

        const now = new Date();
        const hour = now.getHours();
        const status =
          hour >= lateCheckInHour
            ? AttendanceStatus.LATE
            : AttendanceStatus.PRESENT;

        return tx.attendance.create({
          data: {
            employeeId,
            date: today,
            checkIn: now,
            photoUrl,
            status,
            notes,
          },
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Anda sudah absen masuk hari ini');
      }

      throw error;
    }
  }

  async checkOut(employeeId: number, checkOutPhotoUrl: string) {
    await this.assertActiveEmployee(employeeId);

    const today = this.getTodayDateOnly();

    return this.prisma.$transaction(async (tx) => {
      const attendance = await tx.attendance.findFirst({
        where: {
          employeeId,
          date: { gte: today, lt: new Date(today.getTime() + 86400000) },
        },
      });

      if (!attendance) {
        throw new BadRequestException('Anda belum absen masuk hari ini');
      }

      if (attendance.checkOut) {
        throw new BadRequestException('Anda sudah absen pulang hari ini');
      }

      return tx.attendance.update({
        where: { id: attendance.id },
        data: { checkOut: new Date(), checkOutPhotoUrl },
      });
    });
  }

  async getMyAttendance(employeeId: number, month?: number, year?: number) {
    await this.assertActiveEmployee(employeeId);

    if ((month && !year) || (!month && year)) {
      throw new BadRequestException('Bulan dan tahun harus diisi bersamaan');
    }

    const where: Prisma.AttendanceWhereInput = { employeeId };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }

    return this.prisma.attendance.findMany({
      where,
      orderBy: { date: 'desc' },
    });
  }

  async getAllAttendance(params: {
    date?: string;
    department?: string;
    status?: AttendanceStatus;
    page?: number;
    limit?: number;
  }) {
    const page = params.page ?? DEFAULT_PAGE;
    const limit = params.limit ?? DEFAULT_LIMIT;
    const skip = (page - 1) * limit;
    const where: Prisma.AttendanceWhereInput = {};

    if (params.date) {
      const { start, end } = this.getDayRange(this.parseDateOnly(params.date));
      where.date = { gte: start, lte: end };
    }

    if (params.status) {
      where.status = params.status;
    }

    if (params.department) {
      where.employee = { department: params.department };
    }

    const [attendance, total] = await Promise.all([
      this.prisma.attendance.findMany({
        where,
        include: {
          employee: {
            select: {
              id: true,
              fullName: true,
              nip: true,
              department: true,
            },
          },
        },
        skip,
        take: limit,
        orderBy: [{ date: 'desc' }, { checkIn: 'desc' }],
      }),
      this.prisma.attendance.count({ where }),
    ]);

    return {
      data: attendance,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getOne(id: number) {
    const attendance = await this.prisma.attendance.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            id: true,
            fullName: true,
            nip: true,
            department: true,
          },
        },
      },
    });
    if (!attendance) throw new NotFoundException('Data absensi tidak ditemukan');
    return attendance;
  }

  async update(id: number, data: { checkIn?: string; checkOut?: string; notes?: string; status?: string }) {
    const attendance = await this.prisma.attendance.findUnique({ where: { id } });
    if (!attendance) throw new NotFoundException('Data absensi tidak ditemukan');

    const updateData: Prisma.AttendanceUpdateInput = {};

    if (data.checkIn !== undefined) {
      updateData.checkIn = new Date(data.checkIn);
    }
    if (data.checkOut !== undefined) {
      updateData.checkOut = data.checkOut ? new Date(data.checkOut) : null;
    }
    if (data.notes !== undefined) {
      updateData.notes = data.notes;
    }

    if (data.status !== undefined) {
      updateData.status = data.status as AttendanceStatus;
    } else if (data.checkIn !== undefined) {
      const newCheckIn = new Date(data.checkIn);
      const lateCheckInHour = await this.settingsService.getLateCheckInHour();
      updateData.status = newCheckIn.getHours() >= lateCheckInHour
        ? AttendanceStatus.LATE
        : AttendanceStatus.PRESENT;
    }

    return this.prisma.attendance.update({
      where: { id },
      data: updateData,
      include: {
        employee: {
          select: {
            id: true,
            fullName: true,
            nip: true,
            department: true,
          },
        },
      },
    });
  }

  async remove(id: number) {
    const attendance = await this.prisma.attendance.findUnique({ where: { id } });
    if (!attendance) throw new NotFoundException('Data absensi tidak ditemukan');

    this.deletePhotoFile(attendance.photoUrl);
    this.deletePhotoFile(attendance.checkOutPhotoUrl);

    await this.prisma.attendance.delete({ where: { id } });
    return { message: 'Data absensi berhasil dihapus' };
  }

  async getByEmployee(employeeId: number) {
    return this.prisma.attendance.findMany({
      where: { employeeId },
      include: {
        employee: {
          select: {
            id: true,
            fullName: true,
            nip: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });
  }

  async getTodaySummary() {
    const { start: today, end: todayEnd } = this.getDayRange();

    const [totalEmployees, todayAttendance] = await Promise.all([
      this.prisma.employee.count({ where: { isActive: true } }),
      this.prisma.attendance.findMany({
        where: {
          date: { gte: today, lte: todayEnd },
          employee: { isActive: true },
        },
        include: {
          employee: {
            select: { fullName: true, nip: true, department: true },
          },
        },
      }),
    ]);

    const presentCount = todayAttendance.filter(
      (a) => a.status === AttendanceStatus.PRESENT,
    ).length;
    const lateCount = todayAttendance.filter(
      (a) => a.status === AttendanceStatus.LATE,
    ).length;

    return {
      totalEmployees,
      totalAttendance: todayAttendance.length,
      presentCount,
      lateCount,
      attendance: todayAttendance,
    };
  }

  async getPhoto(id: number, user: AuthenticatedUser, type: 'check-in' | 'check-out' = 'check-in') {
    const attendance = await this.prisma.attendance.findUnique({
      where: { id },
      include: {
        employee: {
          select: {
            userId: true,
            isActive: true,
          },
        },
      },
    });

    if (!attendance) {
      throw new NotFoundException('Data absensi tidak ditemukan');
    }

    if (user.role === Role.EMPLOYEE) {
      if (attendance.employee.userId !== user.userId) {
        throw new ForbiddenException('Akses foto ditolak');
      }

      if (!attendance.employee.isActive) {
        throw new ForbiddenException('Akun karyawan nonaktif');
      }
    }

    const rawUrl = type === 'check-out' ? attendance.checkOutPhotoUrl : attendance.photoUrl;
    if (!rawUrl) {
      throw new NotFoundException('Foto tidak ditemukan');
    }

    const uploadRoot = resolve(process.env.UPLOAD_PATH ?? './uploads');
    const filename = basename(rawUrl);
    const filePath = resolve(uploadRoot, filename);

    if (!filePath.startsWith(uploadRoot) || !existsSync(filePath)) {
      throw new NotFoundException('Foto tidak ditemukan');
    }

    return {
      path: filePath,
      contentType: this.getPhotoContentType(filePath),
    };
  }

  private async assertActiveEmployee(employeeId: number) {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: { isActive: true },
    });

    if (!employee) {
      throw new BadRequestException('Profil karyawan tidak ditemukan');
    }

    if (!employee.isActive) {
      throw new ForbiddenException('Akun karyawan nonaktif');
    }
  }

  private parseDateOnly(value: string) {
    const [yearText, monthText, dayText] = value.split('-');
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (
      Number.isNaN(date.getTime()) ||
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      throw new BadRequestException('Format tanggal tidak valid');
    }

    date.setHours(0, 0, 0, 0);
    return date;
  }

  private getDayRange(value = new Date()) {
    const start = new Date(
      Date.UTC(value.getFullYear(), value.getMonth(), value.getDate()),
    );
    const end = new Date(start);
    end.setUTCHours(23, 59, 59, 999);

    return { start, end };
  }

  private getTodayDateOnly() {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  }

  private async findTodayAttendance(employeeId: number) {
    const { start, end } = this.getDayRange();

    return this.prisma.attendance.findFirst({
      where: {
        employeeId,
        date: { gte: start, lte: end },
      },
    });
  }

  private getPhotoContentType(filePath: string) {
    const extension = extname(filePath).toLowerCase();
    if (extension === '.png') return 'image/png';
    if (extension === '.jpg' || extension === '.jpeg') return 'image/jpeg';
    return 'application/octet-stream';
  }

  private deletePhotoFile(photoUrl: string | null) {
    if (!photoUrl) return;
    const uploadRoot = resolve(process.env.UPLOAD_PATH ?? './uploads');
    const filename = basename(photoUrl);
    const filePath = resolve(uploadRoot, filename);
    if (filePath.startsWith(uploadRoot) && existsSync(filePath)) {
      try { unlinkSync(filePath); } catch { /* ignore */ }
    }
  }
}
