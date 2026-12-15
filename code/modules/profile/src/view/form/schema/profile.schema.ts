import { isISO8601 } from 'class-validator';
import * as Yup from 'yup';

import type { ProfileFormValues } from '../form.types';

export const PROFILE_SCHEMA: Yup.ObjectSchema<ProfileFormValues> = Yup.object({
  name: Yup.string().trim().max(256, 'Не больше 256 символов.').defined(),
  surname: Yup.string().trim().max(256, 'Не больше 256 символов.').defined(),
  patronymic: Yup.string().trim().max(256, 'Не больше 256 символов.').defined(),
  birthday: Yup.string()
    .defined()
    .test(
      'date',
      'Укажите корректную дату.',
      (value) => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && isISO8601(value, { strict: true })),
    ),
  sex: Yup.mixed<ProfileFormValues['sex']>().oneOf(['', 'MALE', 'FEMALE']).defined(),
});
