import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  Req,
  Body,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  StreamableFile,
  Res,
  ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { createReadStream } from 'fs';
import { readFile, unlink } from 'fs/promises';
import type { Response } from 'express';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { ListAttendanceQueryDto } from './dto/list-attendance-query.dto';
import { MyAttendanceQueryDto } from './dto/my-attendance-query.dto';

@Controller('attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AttendanceController {
  constructor(
    private attendanceService: AttendanceService,
    private prisma: PrismaService,
  ) {}

  @Post('check-in')
  @Roles('EMPLOYEE')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: process.env.UPLOAD_PATH ?? './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(
            null,
            `attendance_${uniqueSuffix}${extname(file.originalname).toLowerCase()}`,
          );
        },
      }),
      fileFilter: (req, file, cb) => {
        const extension = extname(file.originalname).toLowerCase();
        const hasValidMime = ['image/jpeg', 'image/png'].includes(
          file.mimetype,
        );
        const hasValidExtension = ['.jpg', '.jpeg', '.png'].includes(extension);

        if (!hasValidMime || !hasValidExtension) {
          cb(new BadRequestException('Hanya file gambar yang diperbolehkan'), false);
          return;
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async checkIn(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file: Express.Multer.File,
    @Body('notes') notes?: string,
  ) {
    if (!file) {
      throw new BadRequestException('Foto wajib diupload');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { employee: true },
    });

    if (!user?.employee) {
      throw new BadRequestException('Profil karyawan tidak ditemukan');
    }

    if (!user.employee.isActive) {
      await this.removeUploadedFile(file.path);
      throw new ForbiddenException('Akun karyawan nonaktif');
    }

    if (!(await this.isValidImageFile(file))) {
      await this.removeUploadedFile(file.path);
      throw new BadRequestException('File gambar tidak valid');
    }

    const photoUrl = `/uploads/${file.filename}`;
    try {
      return await this.attendanceService.checkIn(
        user.employee.id,
        photoUrl,
        notes,
      );
    } catch (error) {
      await this.removeUploadedFile(file.path);
      throw error;
    }
  }

  @Post('check-out')
  @Roles('EMPLOYEE')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: process.env.UPLOAD_PATH ?? './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(
            null,
            `checkout_${uniqueSuffix}${extname(file.originalname).toLowerCase()}`,
          );
        },
      }),
      fileFilter: (req, file, cb) => {
        const extension = extname(file.originalname).toLowerCase();
        const hasValidMime = ['image/jpeg', 'image/png'].includes(
          file.mimetype,
        );
        const hasValidExtension = ['.jpg', '.jpeg', '.png'].includes(extension);

        if (!hasValidMime || !hasValidExtension) {
          cb(new BadRequestException('Hanya file gambar yang diperbolehkan'), false);
          return;
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async checkOut(
    @Req() req: AuthenticatedRequest,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Foto wajib diupload');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { employee: true },
    });

    if (!user?.employee) {
      await this.removeUploadedFile(file.path);
      throw new BadRequestException('Profil karyawan tidak ditemukan');
    }

    if (!user.employee.isActive) {
      await this.removeUploadedFile(file.path);
      throw new ForbiddenException('Akun karyawan nonaktif');
    }

    if (!(await this.isValidImageFile(file))) {
      await this.removeUploadedFile(file.path);
      throw new BadRequestException('File gambar tidak valid');
    }

    const photoUrl = `/uploads/${file.filename}`;
    try {
      return await this.attendanceService.checkOut(user.employee.id, photoUrl);
    } catch (error) {
      await this.removeUploadedFile(file.path);
      throw error;
    }
  }

  @Get('my')
  @Roles('EMPLOYEE')
  async getMyAttendance(
    @Req() req: AuthenticatedRequest,
    @Query() query: MyAttendanceQueryDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { employee: true },
    });

    if (!user?.employee) {
      throw new BadRequestException('Profil karyawan tidak ditemukan');
    }

    if (!user.employee.isActive) {
      throw new ForbiddenException('Akun karyawan nonaktif');
    }

    return this.attendanceService.getMyAttendance(
      user.employee.id,
      query.month,
      query.year,
    );
  }

  @Get('today-summary')
  @Roles('ADMIN')
  async getTodaySummary() {
    return this.attendanceService.getTodaySummary();
  }

  @Get()
  @Roles('ADMIN')
  async getAllAttendance(@Query() query: ListAttendanceQueryDto) {
    return this.attendanceService.getAllAttendance(query);
  }

  @Get('employee/:employeeId')
  @Roles('ADMIN')
  async getByEmployee(@Param('employeeId', ParseIntPipe) employeeId: number) {
    return this.attendanceService.getByEmployee(employeeId);
  }

  @Get(':id/photo')
  @Roles('ADMIN', 'EMPLOYEE')
  async getPhoto(
    @Param('id', ParseIntPipe) id: number,
    @Query('type') type: 'check-in' | 'check-out' = 'check-in',
    @Req() req: AuthenticatedRequest,
    @Res({ passthrough: true }) res: Response,
  ) {
    const photo = await this.attendanceService.getPhoto(id, req.user, type);
    res.set({
      'Content-Type': photo.contentType,
      'Cache-Control': 'private, max-age=300',
    });

    return new StreamableFile(createReadStream(photo.path));
  }

  @Get(':id')
  @Roles('ADMIN')
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return this.attendanceService.getOne(id);
  }

  @Patch(':id')
  @Roles('ADMIN')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAttendanceDto,
  ) {
    return this.attendanceService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.attendanceService.remove(id);
  }

  private async isValidImageFile(file: Express.Multer.File) {
    const signature = await readFile(file.path);
    const isJpeg =
      signature.length >= 3 &&
      signature[0] === 0xff &&
      signature[1] === 0xd8 &&
      signature[2] === 0xff;
    const isPng =
      signature.length >= 8 &&
      signature[0] === 0x89 &&
      signature[1] === 0x50 &&
      signature[2] === 0x4e &&
      signature[3] === 0x47 &&
      signature[4] === 0x0d &&
      signature[5] === 0x0a &&
      signature[6] === 0x1a &&
      signature[7] === 0x0a;

    return isJpeg || isPng;
  }

  private async removeUploadedFile(path: string) {
    await unlink(path).catch(() => undefined);
  }
}
