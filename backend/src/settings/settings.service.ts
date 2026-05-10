import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const DEFAULTS: Record<string, string> = {
  LATE_CHECK_IN_HOUR: '9',
};

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async get(key: string): Promise<string> {
    const setting = await this.prisma.setting.findUnique({ where: { key } });
    return setting?.value ?? DEFAULTS[key] ?? '';
  }

  async getAll() {
    const settings = await this.prisma.setting.findMany();
    const map: Record<string, string> = { ...DEFAULTS };
    for (const s of settings) {
      map[s.key] = s.value;
    }
    return map;
  }

  async set(key: string, value: string) {
    return this.prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  async getLateCheckInHour(): Promise<number> {
    const val = await this.get('LATE_CHECK_IN_HOUR');
    const hour = parseInt(val, 10);
    return Number.isNaN(hour) ? 9 : hour;
  }
}
