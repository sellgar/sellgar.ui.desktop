import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

import { Query } from '@sellgar/app';

@Query()
export class CatalogQuery {
  @IsUUID(undefined, { each: true })
  categoryUuid: string | string[];

  @IsString({ each: true })
  @MinLength(1, { each: true })
  @MaxLength(256, { each: true })
  brandCode: string | string[];
}
