import * as yup from 'yup';

export const SETUP_SCHEMA = yup.object({
  password: yup.string().required('Укажите пароль.').min(8, 'Не менее 8 символов.').max(256, 'Не более 256 символов.'),
});
