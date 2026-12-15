import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsDefined, ValidateIf, ValidateNested } from 'class-validator';

import { OrderEntity } from '@library/domain';

export class OrderPageEntity {
  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsDefined()
  @ValidateNested()
  @Type(() => OrderEntity)
  order: OrderEntity | null;

  @Expose() @IsBoolean() hasPersonalLink: boolean;
}
