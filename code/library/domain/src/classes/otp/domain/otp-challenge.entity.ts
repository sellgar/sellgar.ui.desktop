import { Expose } from 'class-transformer';
import { IsISO8601, IsString, Matches } from 'class-validator';

export class OtpChallengeEntity {
  @Expose()
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  requestId: string;

  @Expose()
  @IsISO8601()
  expiresAt: string;

  @Expose()
  @IsISO8601()
  retryAt: string;
}
