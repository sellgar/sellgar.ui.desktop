import { Expose, Type } from 'class-transformer';
import { IsArray, IsBoolean, ValidateNested } from 'class-validator';

import { CategoryNodeEntity, CategoryPathItemEntity, StoreOfferEntity } from '@library/domain';

export class CategoryPageEntity {
  @Expose()
  @IsBoolean()
  found: boolean;

  @Expose()
  @IsBoolean()
  isLeaf: boolean;

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryPathItemEntity)
  breadcrumbs: CategoryPathItemEntity[];

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryNodeEntity)
  nodes: CategoryNodeEntity[];

  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StoreOfferEntity)
  offers: StoreOfferEntity[];
}
