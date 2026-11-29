import { Expose, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsString, Min, ValidateIf, ValidateNested } from 'class-validator';

import { CartEntity } from '@library/domain';

export class CartSelectionResultEntity {
  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @ValidateNested()
  @Type(() => CartEntity)
  cart: CartEntity | null;

  @Expose()
  @IsBoolean()
  failedToLoad: boolean;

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
