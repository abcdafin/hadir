import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { AttendanceService } from './attendance.service';

describe('AttendanceService', () => {
  const prisma = {
    employee: {
      findUnique: jest.fn(),
      count: jest.fn(),
    },
    attendance: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };
  let service: AttendanceService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AttendanceService(prisma as unknown as PrismaService);
  });

  it('blocks checkout when employee has not checked in', async () => {
    prisma.employee.findUnique.mockResolvedValue({ isActive: true });
    prisma.attendance.findMany.mockResolvedValue([]);

    await expect(service.checkOut(1)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects invalid date filters before querying attendance', async () => {
    await expect(
      service.getAllAttendance({
        date: '2026-02-31',
        page: 1,
        limit: 10,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.attendance.findMany).not.toHaveBeenCalled();
  });

  it('blocks employees from reading another employee photo', async () => {
    prisma.attendance.findUnique.mockResolvedValue({
      id: 1,
      photoUrl: '/uploads/photo.png',
      employee: {
        userId: 99,
        isActive: true,
      },
    });

    await expect(
      service.getPhoto(1, {
        userId: 2,
        email: 'employee@company.com',
        role: Role.EMPLOYEE,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
