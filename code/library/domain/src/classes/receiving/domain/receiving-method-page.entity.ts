import { Expose, Type } from 'class-transformer';
import { IsArray, IsDefined, ValidateNested } from 'class-validator';

import { EntityCollection } from '@sellgar/app';

import { MetaEntity } from '../../meta';
import { ReceivingMethodEntity } from './receiving-method.entity';

@EntityCollection({ entity: ReceivingMethodEntity, property: 'items' })
export class ReceivingMethodPageEntity {
  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReceivingMethodEntity)
  items: ReceivingMethodEntity[];

  @Expose() @IsDefined() @ValidateNested() @Type(() => MetaEntity) meta: MetaEntity;
}
