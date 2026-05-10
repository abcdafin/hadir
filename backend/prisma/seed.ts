import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create Admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@company.com' },
    update: {},
    create: {
      email: 'admin@company.com',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log('Admin created:', admin.email);

  // Create Employee 1 - Budi
  const emp1Password = await bcrypt.hash('employee123', 10);
  const user1 = await prisma.user.upsert({
    where: { email: 'budi@company.com' },
    update: {},
    create: {
      email: 'budi@company.com',
      password: emp1Password,
      role: Role.EMPLOYEE,
    },
  });
  const emp1 = await prisma.employee.upsert({
    where: { nip: 'EMP001' },
    update: {},
    create: {
      userId: user1.id,
      nip: 'EMP001',
      fullName: 'Budi Santoso',
      department: 'Engineering',
      position: 'Backend Developer',
      phone: '08123456789',
      address: 'Jakarta Selatan',
    },
  });
  console.log('Employee created:', emp1.fullName);

  // Create Employee 2 - Sari
  const emp2Password = await bcrypt.hash('employee123', 10);
  const user2 = await prisma.user.upsert({
    where: { email: 'sari@company.com' },
    update: {},
    create: {
      email: 'sari@company.com',
      password: emp2Password,
      role: Role.EMPLOYEE,
    },
  });
  const emp2 = await prisma.employee.upsert({
    where: { nip: 'EMP002' },
    update: {},
    create: {
      userId: user2.id,
      nip: 'EMP002',
      fullName: 'Sari Dewi',
      department: 'Engineering',
      position: 'Frontend Developer',
    },
  });
  console.log('Employee created:', emp2.fullName);

  // Create Employee 3 - Andi
  const emp3Password = await bcrypt.hash('employee123', 10);
  const user3 = await prisma.user.upsert({
    where: { email: 'andi@company.com' },
    update: {},
    create: {
      email: 'andi@company.com',
      password: emp3Password,
      role: Role.EMPLOYEE,
    },
  });
  const emp3 = await prisma.employee.upsert({
    where: { nip: 'EMP003' },
    update: {},
    create: {
      userId: user3.id,
      nip: 'EMP003',
      fullName: 'Andi Pratama',
      department: 'HR',
      position: 'HR Staff',
    },
  });
  console.log('Employee created:', emp3.fullName);

  console.log('Seed data completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
