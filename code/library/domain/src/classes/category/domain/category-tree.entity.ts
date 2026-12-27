import { Expose, Type } from 'class-transformer';
import { IsArray, ValidateNested } from 'class-validator';

import { CategoryNodeEntity } from './category-node.entity';

export class CategoryTreeEntity {
  @Expose()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CategoryNodeEntity)
  nodes: CategoryNodeEntity[];
}
