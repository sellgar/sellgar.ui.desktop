import { Expose } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @Expose()
  @IsString()
  @IsNotEmpty()
  login: string;

  @Expose()
  @IsString()
  @IsNotEmpty()
  password: string;
}
