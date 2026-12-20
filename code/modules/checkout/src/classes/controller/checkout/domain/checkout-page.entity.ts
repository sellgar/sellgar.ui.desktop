import { Expose, Type } from 'class-transformer';
import { IsArray, IsDefined, ValidateNested } from 'class-validator';

import { OrderEntity, PickupPointEntity, ReceivingMethodEntity } from '@library/domain';

export class CheckoutPageEntity {
  @Expose() @IsDefined() @ValidateNested() @Type(() => OrderEntity) order: OrderEntity;

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceivingMethodEntity)
  methods: ReceivingMethodEntity[];

  @Expose() @IsArray() @ValidateNested({ each: true }) @Type(() => PickupPointEntity) pickupPoints: PickupPointEntity[];
}
