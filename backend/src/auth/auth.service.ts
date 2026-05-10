import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { Prisma } from '@prisma/client';

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { employee: true },
    });

    if (!user) {
      throw new UnauthorizedException('Email atau kata sandi salah');
    }

    if (user.lockedUntil && new Date() < user.lockedUntil) {
      const remainingMinutes = Math.ceil(
        (user.lockedUntil.getTime() - Date.now()) / 60000,
      );
      throw new ForbiddenException(
        `Akun terkunci. Coba lagi dalam ${remainingMinutes} menit.`,
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      await this.handleFailedLogin(user.id, user.failedAttempts);
      throw new UnauthorizedException('Email atau kata sandi salah');
    }

    if (user.employee && !user.employee.isActive) {
      throw new ForbiddenException('Akun karyawan nonaktif');
    }

    await this.resetFailedAttempts(user.id);

    const payload = { sub: user.id, email: user.email, role: user.role };
    const access_token = this.jwtService.sign(payload);

    return {
      access_token,
      user: this.omitPassword(user),
    };
  }

  async resetPassword(email: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Pengguna tidak ditemukan');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        failedAttempts: 0,
        lockedUntil: null,
      },
    });

    return { message: 'Kata sandi berhasil direset' };
  }

  async register(dto: RegisterDto) {
    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: dto.email }, { employee: { nip: dto.nip } }],
      },
      include: { employee: true },
    });

    if (existingUser?.email === dto.email) {
      throw new ConflictException('Email sudah terdaftar');
    }

    if (existingUser?.employee?.nip === dto.nip) {
      throw new ConflictException('NIP sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    try {
      const user = await this.prisma.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          role: 'EMPLOYEE',
          employee: {
            create: {
              nip: dto.nip,
              fullName: dto.fullName,
              department: dto.department,
              position: dto.position,
              phone: dto.phone,
              address: dto.address,
            },
          },
        },
        include: { employee: true },
      });

      return this.omitPassword(user);
    } catch (error) {
      this.throwUniqueConflict(error);
    }
  }

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employee: true },
    });
    if (!user) {
      throw new UnauthorizedException('Pengguna tidak ditemukan');
    }
    return this.omitPassword(user);
  }

  async updateProfile(userId: number, data: { phone?: string; address?: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { employee: true },
    });
    if (!user?.employee) {
      throw new UnauthorizedException('Profil karyawan tidak ditemukan');
    }

    await this.prisma.employee.update({
      where: { id: user.employee.id },
      data: {
        phone: data.phone,
        address: data.address,
      },
    });

    return this.getProfile(userId);
  }

  private async handleFailedLogin(userId: number, currentAttempts: number) {
    const newAttempts = currentAttempts + 1;
    const updateData: { failedAttempts: number; lockedUntil?: Date } = {
      failedAttempts: newAttempts,
    };

    if (newAttempts >= MAX_FAILED_ATTEMPTS) {
      updateData.lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    });
  }

  private async resetFailedAttempts(userId: number) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { failedAttempts: 0, lockedUntil: null },
    });
  }

  private omitPassword<T extends { password: string }>(
    user: T,
  ): Omit<T, 'password'> {
    const { password, ...userWithoutPassword } = user;
    void password;
    return userWithoutPassword;
  }

  private throwUniqueConflict(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const target = Array.isArray(error.meta?.target) ? error.meta.target : [];
      if (target.includes('email')) {
        throw new ConflictException('Email sudah terdaftar');
      }
      if (target.includes('nip')) {
        throw new ConflictException('NIP sudah terdaftar');
      }
      throw new ConflictException('Data sudah ada di sistem');
    }

    throw error;
  }
}
