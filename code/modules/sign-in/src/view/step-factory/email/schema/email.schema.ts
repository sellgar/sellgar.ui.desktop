import * as yup from 'yup';

export const EMAIL_SCHEMA = yup.object({
  login: yup
    .string()
    .trim()
    .required('Укажите email.')
    .email('Проверьте адрес email.')
    .max(254, 'Не более 254 символов.'),
});
