import { Expose } from 'class-transformer';
import { Matches, ValidateIf } from 'class-validator';

export class OrderQueryDto {
  @Expose()
  @ValidateIf((_object, value) => value !== undefined)
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  access?: string;
}
