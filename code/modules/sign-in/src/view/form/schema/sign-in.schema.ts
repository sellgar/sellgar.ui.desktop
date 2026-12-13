import * as Yup from 'yup';

import type { SignInInput } from '../../../classes/controller/sign-in/input/sign-in.input';

export const SIGN_IN_SCHEMA: Yup.ObjectSchema<SignInInput> = Yup.object({
  login: Yup.string().trim().required('Укажите телефон или email.').max(256, 'Не более 256 символов.'),
  password: Yup.string().required('Укажите пароль.'),
});
