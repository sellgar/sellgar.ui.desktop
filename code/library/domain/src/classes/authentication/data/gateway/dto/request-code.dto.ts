import { Expose } from 'class-transformer';
import { IsEmail, MaxLength } from 'class-validator';

export class RequestCodeDto {
  @Expose()
  @IsEmail()
  @MaxLength(254)
  login: string;
}
