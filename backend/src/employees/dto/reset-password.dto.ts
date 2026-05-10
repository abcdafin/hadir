import { IsString } from 'class-validator';
import { IsStrongPassword } from '../../common/password-validator';

export class ResetPasswordDto {
  @IsString()
  @IsStrongPassword()
  password: string;
}
