import { Expose } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class UserEntity {
  @Expose()
  @IsUUID()
  uuid: string;
}
