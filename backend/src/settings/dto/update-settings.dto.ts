import { IsString, IsIn, IsNotEmpty } from 'class-validator';

const ALLOWED_KEYS = ['LATE_CHECK_IN_HOUR'] as const;

export class UpdateSettingsDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(ALLOWED_KEYS, { message: 'Key setting tidak valid' })
  key: string;

  @IsString()
  @IsNotEmpty()
  value: string;
}
