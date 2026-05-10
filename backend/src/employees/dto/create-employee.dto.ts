import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { sanitize } from '../../common/sanitize';
import { IsStrongPassword } from '../../common/password-validator';

export class CreateEmployeeDto {
  @IsEmail()
  @sanitize()
  email: string;

  @IsString()
  @IsStrongPassword()
  password: string;

  @IsString()
  @IsNotEmpty()
  @sanitize()
  nip: string;

  @IsString()
  @IsNotEmpty()
  @sanitize()
  fullName: string;

  @IsString()
  @IsNotEmpty()
  @sanitize()
  department: string;

  @IsString()
  @IsNotEmpty()
  @sanitize()
  position: string;

  @IsOptional()
  @IsString()
  @sanitize()
  phone?: string;

  @IsOptional()
  @IsString()
  @sanitize()
  address?: string;
}
