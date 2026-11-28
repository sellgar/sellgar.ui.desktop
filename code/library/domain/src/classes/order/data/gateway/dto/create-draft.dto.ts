import { Expose, Transform, Type } from 'class-transformer';
import { ArrayMinSize, ArrayUnique, IsArray, IsUUID, ValidateNested } from 'class-validator';

import { SelectedItemDto } from './selected-item.dto.ts';

export class CreateDraftDto {
  @Expose()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @Expose()
  @IsUUID()
  commandId: string;

  @Expose()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @Expose()
  @IsUUID()
  cartUuid: string;

  @Expose()
  @IsArray()
  @Expose()
  @ArrayMinSize(1)
  @Expose()
  @ArrayUnique((item: SelectedItemDto) => item.recordUuid)
  @Expose()
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => SelectedItemDto)
  items: SelectedItemDto[];
}
