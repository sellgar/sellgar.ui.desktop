import { Expose } from 'class-transformer';
import { IsInt, IsString, IsUUID, IsIn, IsOptional } from 'class-validator';

export class VariantImageEntity {
  @Expose() @IsIn(['s3', 'external']) source: 's3' | 'external';
  @Expose() @IsString() path: string;

  @Expose()
  @IsUUID()
  imageUuid: string;

  @Expose()
  @IsOptional()
  @IsString()
  imageUrl: string;

  @Expose()
  @IsString()
  fileName: string;

  @Expose()
  @IsInt()
  order: number;
}
