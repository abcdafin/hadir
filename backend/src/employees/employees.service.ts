import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  async findAll(page: number = 1, limit: number = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where: Prisma.EmployeeWhereInput = {};

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { department: { contains: search } },
        { nip: { contains: search } },
      ];
    }

    const [employees, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        include: { user: { select: { id: true, email: true, role: true } } },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.employee.count({ where }),
    ]);

    return {
      data: employees,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getDepartments() {
    const result = await this.prisma.employee.findMany({
      where: { isActive: true },
      select: { department: true },
      distinct: ['department'],
      orderBy: { department: 'asc' },
    });
    return result.map((r) => r.department);
  }

  async findOne(id: number) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: { user: { select: { id: true, email: true, role: true } } },
    });
    if (!employee) throw new NotFoundException('Karyawan tidak ditemukan');
    return employee;
  }

  async create(dto: CreateEmployeeDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    try {
      return await this.prisma.user.create({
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
        select: {
          id: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          employee: true,
        },
      });
    } catch (error) {
      this.throwUniqueConflict(error);
    }
  }

  async update(id: number, dto: UpdateEmployeeDto) {
    const employee = await this.prisma.employee.findUnique({ where: { id } });
    if (!employee) throw new NotFoundException('Karyawan tidak ditemukan');

    return this.prisma.employee.update({
      where: { id },
      data: {
        fullName: dto.fullName,
        department: dto.department,
        position: dto.position,
        phone: dto.phone,
        address: dto.address,
      },
    });
  }

  async deactivate(id: number) {
    const employee = await this.prisma.employee.findUnique({ where: { id } });
    if (!employee) throw new NotFoundException('Karyawan tidak ditemukan');

    return this.prisma.employee.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async reactivate(id: number) {
    const employee = await this.prisma.employee.findUnique({ where: { id } });
    if (!employee) throw new NotFoundException('Karyawan tidak ditemukan');

    return this.prisma.employee.update({
      where: { id },
      data: { isActive: true },
    });
  }

  async resetPassword(id: number, password: string) {
    const employee = await this.prisma.employee.findUnique({ where: { id } });
    if (!employee) throw new NotFoundException('Karyawan tidak ditemukan');

    const hashedPassword = await bcrypt.hash(password, 10);
    await this.prisma.user.update({
      where: { id: employee.userId },
      data: {
        password: hashedPassword,
        failedAttempts: 0,
        lockedUntil: null,
      },
    });

    return { message: 'Kata sandi berhasil direset' };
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
