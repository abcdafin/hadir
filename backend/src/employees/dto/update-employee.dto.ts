import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { sanitize } from '../../common/sanitize';

export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @sanitize()
  fullName?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @sanitize()
  department?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @sanitize()
  position?: string;

  @IsOptional()
  @IsString()
  @sanitize()
  phone?: string;

  @IsOptional()
  @IsString()
  @sanitize()
  address?: string;
}
