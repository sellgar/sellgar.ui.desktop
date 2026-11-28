import { Expose, Transform } from 'class-transformer';
import { IsInt, IsString, IsUUID, Matches, Max, Min } from 'class-validator';

export class SelectedItemDto {
  @Expose()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase() : value))
  @Expose()
  @IsUUID()
  recordUuid: string;

  @Expose()
  @IsInt()
  @Min(1)
  @Max(2147483647)
  quantity: number;

  @Expose()
  @IsString()
  @Matches(/^[1-9]\d*$/)
  expectedItemVersion: string;
}
