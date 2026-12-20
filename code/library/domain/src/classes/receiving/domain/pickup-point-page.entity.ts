import { Expose, Type } from 'class-transformer';
import { IsArray, IsDefined, ValidateNested } from 'class-validator';

import { EntityCollection } from '@sellgar/app';

import { MetaEntity } from '../../meta';
import { PickupPointEntity } from './pickup-point.entity';

@EntityCollection({ entity: PickupPointEntity, property: 'items' })
export class PickupPointPageEntity {
  @Expose() @IsArray() @ValidateNested({ each: true }) @Type(() => PickupPointEntity) items: PickupPointEntity[];

  @Expose() @IsDefined() @ValidateNested() @Type(() => MetaEntity) meta: MetaEntity;
}
