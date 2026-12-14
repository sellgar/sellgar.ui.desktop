import { Expose } from 'class-transformer';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class SetPasswordDto {
  @Expose()
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  requestId: string;

  @Expose()
  @IsString()
  @MinLength(8)
  @MaxLength(256)
  password: string;
}
