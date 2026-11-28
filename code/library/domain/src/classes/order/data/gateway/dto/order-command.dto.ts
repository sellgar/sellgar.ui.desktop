import { Expose } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class OrderCommandDto {
  @Expose()
  @IsUUID()
  commandId: string;
}
