import { Expose } from 'class-transformer';
import { IsString, Matches } from 'class-validator';

export class VerifyCodeDto {
  @Expose()
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  requestId: string;

  @Expose()
  @IsString()
  @Matches(/^\d{6}$/)
  code: string;
}
