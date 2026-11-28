import { Expose, Transform } from 'class-transformer';
import { IsEmail, IsPhoneNumber, MaxLength } from 'class-validator';

import { OrderCommandDto } from './order-command.dto.ts';

export class ConfirmOrderDto extends OrderCommandDto {
  @Expose()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail()
  @MaxLength(254)
  email: string;

  @Expose()
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/[\s()-]/g, '') : value))
  @IsPhoneNumber()
  @MaxLength(16)
  phone: string;
}
