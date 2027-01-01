import { Expose, Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsDefined,
  IsInt,
  IsString,
  IsUUID,
  Matches,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
  IsIn,
  MaxLength,
  MinLength,
} from 'class-validator';

import { OrderPriceEntity } from './order-price.entity.ts';

export class OrderItemEntity {
  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsIn(['s3', 'external'])
  @Transform(({ value }) => value ?? null)
  imageSource: 's3' | 'external' | null = null;

  @Expose()
  @IsUUID()
  recordUuid: string;

  @Expose()
  @IsUUID()
  offerUuid: string;

  @Expose()
  @IsUUID()
  productUuid: string;

  @Expose()
  @IsUUID()
  variantUuid: string;

  @Expose()
  @IsString()
  productName: string;

  @Expose()
  @IsString()
  variantName: string;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  article: string | null;

  @Expose()
  @IsArray()
  @IsString({ each: true })
  clarifications: string[];

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsUUID()
  imageUuid: string | null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  @MinLength(1)
  @MaxLength(2048)
  @Transform(({ value }) => value ?? null)
  imagePath: string | null = null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  @Transform(({ value }) => value ?? null)
  imageUrl: string | null = null;

  @Expose()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  quantity: number;

  @Expose()
  @IsDefined()
  @ValidateNested()
  @Type(() => OrderPriceEntity)
  unitPrice: OrderPriceEntity;

  @Expose()
  @IsString()
  @Matches(/^\d+\.\d{2}$/)
  subtotal: string;
}
