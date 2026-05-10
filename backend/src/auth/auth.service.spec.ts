import { ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const prisma = {
    user: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
    },
  };
  const jwtService = {
    sign: jest.fn().mockReturnValue('signed-token'),
  };
  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(
      prisma as unknown as PrismaService,
      jwtService as unknown as JwtService,
    );
  });

  it('blocks inactive employee login', async () => {
    const password = await bcrypt.hash('employee123', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'inactive@company.com',
      password,
      role: Role.EMPLOYEE,
      employee: { isActive: false },
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(
      service.login('inactive@company.com', 'employee123'),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('omits password from successful login response', async () => {
    const password = await bcrypt.hash('employee123', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'employee@company.com',
      password,
      role: Role.EMPLOYEE,
      employee: { isActive: true },
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const result = await service.login('employee@company.com', 'employee123');

    expect(result.access_token).toBe('signed-token');
    expect('password' in result.user).toBe(false);
  });
});
