import { IsString, MaxLength, MinLength } from 'class-validator';

import { Query } from '@sellgar/app';

@Query()
export class CategoryQuery {
  @IsString({ each: true })
  @MinLength(1, { each: true })
  @MaxLength(256, { each: true })
  brandCode: string | string[];
}
