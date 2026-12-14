import { Expose, Type } from 'class-transformer';
import { IsDefined, ValidateIf, ValidateNested } from 'class-validator';

import { PersonEntity } from '../../person';
import { UserEntity } from '../../user';

export class ProfileEntity {
  @Expose()
  @IsDefined()
  @ValidateNested()
  @Type(() => UserEntity)
  user: UserEntity;

  @Expose()
  @ValidateIf((_object, value) => value !== null)
  @IsDefined()
  @ValidateNested()
  @Type(() => PersonEntity)
  person: PersonEntity | null;
}
