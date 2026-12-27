import { Expose, Type } from 'class-transformer';
import { IsArray, IsString, ValidateIf, ValidateNested } from 'class-validator';

import { CategoryNodeEntity } from '@library/domain';

export class CategoryNavigationResultEntity {
  @Expose()
  @Type(() => CategoryNodeEntity)
  @ValidateIf((_object, value) => value !== null)
  @ValidateNested()
  parent: CategoryNodeEntity | null;

  @Expose()
  @Type(() => CategoryNodeEntity)
  @ValidateIf((_object, value) => value !== null)
  @ValidateNested()
  current: CategoryNodeEntity | null;

  @Expose()
  @IsArray()
  @Type(() => CategoryNodeEntity)
  @ValidateNested({ each: true })
  siblings: CategoryNodeEntity[];

  @Expose()
  @IsArray()
  @IsString({ each: true })
  parentPath: string[];
}
