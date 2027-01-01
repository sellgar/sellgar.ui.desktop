import { Expose } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, IsUUID, ValidateIf, IsIn } from 'class-validator';

import { PropertyOptionExtraKind } from './property-option-extra-kind.enum.ts';
import { PropertyOptionTextDisplay } from './property-option-text-display.enum.ts';

export class PropertyOptionExtraEntity {
  @Expose() @IsOptional() @IsIn(['s3', 'external']) imageSource: 's3' | 'external' | null;

  @Expose()
  @IsEnum(PropertyOptionExtraKind)
  type: PropertyOptionExtraKind;

  @Expose()
  @IsInt()
  sortOrder: number;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsEnum(PropertyOptionTextDisplay)
  textDisplay: PropertyOptionTextDisplay | null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  valueText: string | null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  valueColor: string | null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  imagePath: string | null;

  @Expose()
  @IsOptional()
  @IsString()
  imageUrl?: string;
}
