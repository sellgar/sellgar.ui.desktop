import { Expose } from 'class-transformer';
import { IsString, Matches } from 'class-validator';

import { OrderCommandDto } from './order-command.dto.ts';

export class CancelOrderDto extends OrderCommandDto {
  @Expose()
  @IsString()
  @Matches(/^[1-9]\d*$/)
  expectedVersion: string;
}
