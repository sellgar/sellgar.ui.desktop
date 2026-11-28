import { Expose } from 'class-transformer';
import { IsString, IsUUID, Matches } from 'class-validator';

export class OrderLinkDto {
  @Expose()
  @IsUUID()
  orderUuid: string;

  @Expose()
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{43}$/)
  accessToken: string;
}
