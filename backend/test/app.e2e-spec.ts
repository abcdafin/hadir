import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { mkdirSync } from 'fs';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

const pngFixture = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);

interface LoginResponseBody {
  access_token: string;
  user: {
    password?: unknown;
  };
}

interface ApiErrorBody {
  message: string;
}

interface EmployeeCreateResponseBody {
  password?: unknown;
}

interface AttendanceCreateResponseBody {
  id: number;
}

describe('HADIR API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const marker = `e2e_${Date.now()}`;
  const adminEmail = `admin_${marker}@company.com`;
  const employeeEmail = `employee_${marker}@company.com`;
  const otherEmployeeEmail = `other_${marker}@company.com`;
  const inactiveEmail = `inactive_${marker}@company.com`;
  const checkoutOnlyEmail = `checkout_${marker}@company.com`;
  let adminToken = '';
  let employeeToken = '';
  let otherEmployeeToken = '';
  let checkedInAttendanceId = 0;
  let inactiveEmployeeId = 0;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test_secret_for_hadir_e2e_suite_1234567890';
    process.env.JWT_EXPIRES_IN = '1d';
    mkdirSync('uploads', { recursive: true });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
    prisma = app.get(PrismaService);
    await seedUsers();
  });

  afterAll(async () => {
    await prisma.attendance.deleteMany({
      where: { employee: { user: { email: { contains: marker } } } },
    });
    await prisma.employee.deleteMany({
      where: { user: { email: { contains: marker } } },
    });
    await prisma.user.deleteMany({
      where: { email: { contains: marker } },
    });
    await app.close();
  });

  it('logs in active users and omits password from the response', async () => {
    const adminResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: adminEmail, password: 'admin123' })
      .expect(201);
    const adminBody = adminResponse.body as LoginResponseBody;
    expect(adminBody.user.password).toBeUndefined();
    adminToken = adminBody.access_token;

    const employeeResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: employeeEmail, password: 'employee123' })
      .expect(201);
    const employeeBody = employeeResponse.body as LoginResponseBody;
    expect(employeeBody.user.password).toBeUndefined();
    employeeToken = employeeBody.access_token;

    const otherEmployeeResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: otherEmployeeEmail, password: 'employee123' })
      .expect(201);
    const otherEmployeeBody = otherEmployeeResponse.body as LoginResponseBody;
    otherEmployeeToken = otherEmployeeBody.access_token;
  });

  it('blocks inactive employee login', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: inactiveEmail, password: 'employee123' })
      .expect(403);
    const body = response.body as ApiErrorBody;
    expect(body.message).toBe('Akun karyawan nonaktif');
  });

  it('reactivates inactive employees and allows login again', async () => {
    await request(app.getHttpServer())
      .patch(`/api/employees/${inactiveEmployeeId}/reactivate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200)
      .expect(({ body }) => {
        expect((body as { isActive: boolean }).isActive).toBe(true);
      });

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: inactiveEmail, password: 'employee123' })
      .expect(201);
  });

  it('enforces role-based access', async () => {
    await request(app.getHttpServer())
      .get('/api/employees')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .post('/api/attendance/check-in')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);
  });

  it('returns validation errors instead of 500 for invalid queries', async () => {
    await request(app.getHttpServer())
      .get('/api/attendance?status=INVALID')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(400);

    await request(app.getHttpServer())
      .get('/api/attendance?date=not-a-date')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(400);

    await request(app.getHttpServer())
      .get('/api/employees?page=0&limit=-1')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(400);
  });

  it('creates employees without returning password and reports duplicates as conflict', async () => {
    const payload = {
      email: `created_${marker}@company.com`,
      password: 'employee123',
      nip: `CRT-${marker}`,
      fullName: 'Created Employee',
      department: 'QA',
      position: 'QA Analyst',
    };

    const createResponse = await request(app.getHttpServer())
      .post('/api/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload)
      .expect(201);
    const createBody = createResponse.body as EmployeeCreateResponseBody;
    expect(createBody.password).toBeUndefined();

    await request(app.getHttpServer())
      .post('/api/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload)
      .expect(409);
  });

  it('handles employee check-in, duplicate check-in, checkout, and photo permissions', async () => {
    const checkInResponse = await request(app.getHttpServer())
      .post('/api/attendance/check-in')
      .set('Authorization', `Bearer ${employeeToken}`)
      .field('notes', 'Working from home')
      .attach('photo', pngFixture, {
        filename: 'attendance.png',
        contentType: 'image/png',
      })
      .expect(201);

    const checkInBody = checkInResponse.body as AttendanceCreateResponseBody;
    checkedInAttendanceId = checkInBody.id;

    await request(app.getHttpServer())
      .post('/api/attendance/check-in')
      .set('Authorization', `Bearer ${employeeToken}`)
      .field('notes', 'Duplicate')
      .attach('photo', pngFixture, {
        filename: 'attendance.png',
        contentType: 'image/png',
      })
      .expect(400);

    await request(app.getHttpServer())
      .get(`/api/attendance/${checkedInAttendanceId}/photo`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(200)
      .expect('Content-Type', /image\/png/);

    await request(app.getHttpServer())
      .get(`/api/attendance/${checkedInAttendanceId}/photo`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/attendance/${checkedInAttendanceId}/photo`)
      .set('Authorization', `Bearer ${otherEmployeeToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .post('/api/attendance/check-out')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(201);
  });

  it('blocks checkout before check-in', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: checkoutOnlyEmail, password: 'employee123' })
      .expect(201);
    const body = response.body as LoginResponseBody;

    await request(app.getHttpServer())
      .post('/api/attendance/check-out')
      .set('Authorization', `Bearer ${body.access_token}`)
      .expect(400);
  });

  async function seedUsers() {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const employeePassword = await bcrypt.hash('employee123', 10);

    await prisma.user.create({
      data: {
        email: adminEmail,
        password: adminPassword,
        role: Role.ADMIN,
      },
    });

    await createEmployee(
      employeeEmail,
      `EMP-${marker}`,
      true,
      employeePassword,
    );
    await createEmployee(
      otherEmployeeEmail,
      `OTH-${marker}`,
      true,
      employeePassword,
    );
    inactiveEmployeeId = await createEmployee(
      inactiveEmail,
      `INA-${marker}`,
      false,
      employeePassword,
    );
    await createEmployee(
      checkoutOnlyEmail,
      `CHK-${marker}`,
      true,
      employeePassword,
    );
  }

  async function createEmployee(
    email: string,
    nip: string,
    isActive: boolean,
    password: string,
  ) {
    const user = await prisma.user.create({
      data: {
        email,
        password,
        role: Role.EMPLOYEE,
        employee: {
          create: {
            nip,
            fullName: `Employee ${nip}`,
            department: 'Engineering',
            position: 'Developer',
            isActive,
          },
        },
      },
      include: { employee: true },
    });

    if (!user.employee) {
      throw new Error('Seed employee profile was not created');
    }

    return user.employee.id;
  }
});
