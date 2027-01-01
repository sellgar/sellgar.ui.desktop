import { Expose } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, Min, IsIn } from 'class-validator';

export class CategoryImageEntity {
  @Expose() @IsIn(['s3', 'external']) source: 's3' | 'external';
  @Expose() @IsString() path: string;

  @Expose() @IsOptional() @IsString() imageUrl?: string;

  @Expose() @IsUUID() imageUuid: string;

  @Expose() @IsString() @IsNotEmpty() @MaxLength(256) fileName: string;

  @Expose() @IsInt() @Min(0) sortOrder: number;
}
