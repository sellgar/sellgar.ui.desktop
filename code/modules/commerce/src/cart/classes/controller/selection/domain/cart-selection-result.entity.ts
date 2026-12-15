import { Expose, Type } from 'class-transformer';
import { IsArray, IsInt, IsString, Min, ValidateIf, ValidateNested } from 'class-validator';

import { CartEntity } from '@library/domain';

export class CartSelectionResultEntity {
  @Expose()
  @ValidateNested()
  @Type(() => CartEntity)
  cart: CartEntity;

  @Expose()
  @IsArray()
  @IsString({ each: true })
  selectedRecordUuids: string[];

  @Expose()
  @IsInt()
  @Min(0)
  availableCount: number;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  total: string | null;
}
