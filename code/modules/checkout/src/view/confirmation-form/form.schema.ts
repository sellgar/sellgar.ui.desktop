import { isEmail, isPhoneNumber } from 'class-validator';
import * as yup from 'yup';

import { DeliveryMethodCode } from '@library/domain';

import type { ConfirmationFormData } from './form.types';

export const schema: yup.ObjectSchema<ConfirmationFormData> = yup.object({
  receivingMethod: yup
    .mixed<DeliveryMethodCode | ''>()
    .oneOf(['', ...Object.values(DeliveryMethodCode)])
    .defined(),
  pickupPoint: yup.string().defined(),
  deliveryAddress: yup.string().defined(),
  email: yup
    .string()
    .trim()
    .required('Укажите email')
    .max(254, 'Не более 254 символов')
    .test('email', 'Укажите корректный email', (value) => !value || isEmail(value)),
  phone: yup
    .string()
    .required('Укажите телефон')
    .test(
      'phone',
      'Укажите полный номер с кодом страны',
      (value) => !value || (value.length <= 15 && isPhoneNumber(`+${value}`)),
    ),
});
