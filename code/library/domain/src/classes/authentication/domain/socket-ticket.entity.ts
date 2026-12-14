import { Expose } from 'class-transformer';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class SocketTicketEntity {
  @Expose()
  @IsString()
  @IsNotEmpty()
  ticket: string;

  @Expose()
  @IsDateString()
  expiresAt: string;
}
