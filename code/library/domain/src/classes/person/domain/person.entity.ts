import { Expose } from 'class-transformer';
import { IsDateString, IsIn, IsString, IsUUID, ValidateIf } from 'class-validator';

export class PersonEntity {
  @Expose()
  @IsUUID()
  uuid: string;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  name: string | null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  surname: string | null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsString()
  patronymic: string | null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsDateString()
  birthday: string | null;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsIn(['MALE', 'FEMALE'])
  sex: 'MALE' | 'FEMALE' | null;
}
