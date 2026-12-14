import * as yup from 'yup';

export const CONFIRMATION_SCHEMA = yup.object({
  code: yup
    .string()
    .required('Введите код.')
    .matches(/^\d{6}$/, 'Введите 6 цифр кода.'),
});
