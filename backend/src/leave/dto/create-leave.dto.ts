import { IsNotEmpty, IsString, IsEnum, IsDateString, MaxLength } from 'class-validator';
import { sanitize } from '../../common/sanitize';

export class CreateLeaveDto {
  @IsEnum(['SICK', 'PERSONAL', 'ANNUAL'])
  type: string;

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsNotEmpty()
  @IsString()
  @MaxLength(500, { message: 'Alasan maksimal 500 karakter' })
  @sanitize()
  reason: string;
}
