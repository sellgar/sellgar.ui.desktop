import { Expose, Transform } from 'class-transformer';
import { IsEmail, MaxLength } from 'class-validator';

import { OrderCommandDto } from './order-command.dto.ts';

export class ConfirmOrderDto extends OrderCommandDto {
  @Expose()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @Expose()
  @IsEmail()
  @MaxLength(254)
  email: string;
}
