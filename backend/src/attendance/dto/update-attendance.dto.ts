import { IsOptional, IsString, IsDateString, IsEnum, MaxLength } from 'class-validator';
import { sanitize } from '../../common/sanitize';

export class UpdateAttendanceDto {
  @IsOptional()
  @IsDateString()
  checkIn?: string;

  @IsOptional()
  @IsDateString()
  checkOut?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Catatan maksimal 500 karakter' })
  @sanitize()
  notes?: string;

  @IsOptional()
  @IsEnum(['PRESENT', 'LATE', 'ABSENT'])
  status?: string;
}
