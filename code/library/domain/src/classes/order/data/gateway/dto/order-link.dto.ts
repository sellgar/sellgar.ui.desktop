import { Expose } from 'class-transformer';
import { IsString, Matches } from 'class-validator';

import { OrderReferenceDto } from './order-reference.dto.ts';

export class OrderLinkDto extends OrderReferenceDto {
  @Expose()
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  accessToken: string;
}
