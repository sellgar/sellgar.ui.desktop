import { Expose } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, Min } from 'class-validator';

export class CategoryImageEntity {
  @Expose() @IsOptional() @IsString() imageUrl?: string;

  @Expose() @IsUUID() imageUuid: string;

  @Expose() @IsString() @IsNotEmpty() @MaxLength(256) fileName: string;

  @Expose() @IsInt() @Min(0) sortOrder: number;
}
