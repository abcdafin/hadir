import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { EmployeesService } from './employees.service';

describe('EmployeesService', () => {
  const prisma = {
    employee: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    user: {
      create: jest.fn(),
    },
  };
  let service: EmployeesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new EmployeesService(prisma as unknown as PrismaService);
  });

  it('maps duplicate email errors to conflict responses', async () => {
    prisma.user.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: 'test',
        meta: { target: ['email'] },
      }),
    );

    await expect(
      service.create({
        email: 'employee@company.com',
        password: 'employee123',
        nip: 'EMP999',
        fullName: 'Employee',
        department: 'Engineering',
        position: 'Developer',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('reactivates an inactive employee', async () => {
    prisma.employee.findUnique.mockResolvedValue({ id: 1, isActive: false });
    prisma.employee.update.mockResolvedValue({ id: 1, isActive: true });

    await expect(service.reactivate(1)).resolves.toMatchObject({
      id: 1,
      isActive: true,
    });
    expect(prisma.employee.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { isActive: true },
    });
  });

  it('throws not found when reactivating a missing employee', async () => {
    prisma.employee.findUnique.mockResolvedValue(null);

    await expect(service.reactivate(999)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
