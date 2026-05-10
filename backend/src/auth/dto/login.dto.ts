import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { sanitize } from '../../common/sanitize';

export class LoginDto {
  @IsEmail()
  @sanitize()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
