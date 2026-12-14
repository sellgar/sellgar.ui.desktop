import { Expose } from 'class-transformer';
import { IsIn, IsISO8601, IsString, Matches, ValidateIf } from 'class-validator';

export class AuthenticationResultEntity {
  @Expose()
  @IsIn(['authenticated', 'set_password'])
  step: 'authenticated' | 'set_password';

  @Expose()
  @ValidateIf((value, field) => field !== undefined || value.step === 'set_password')
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  requestId?: string;

  @Expose()
  @ValidateIf((value, field) => field !== undefined || value.step === 'set_password')
  @IsISO8601()
  expiresAt?: string;
}
