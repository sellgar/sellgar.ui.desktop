import { isEmail, isPhoneNumber } from 'class-validator';
import * as yup from 'yup';

import { DeliveryMethodCode, type PickupPointEntity, type ReceivingMethodEntity } from '@library/domain';

import type { ConfirmationFormData } from './form.types';

export const createSchema = (
  methods: ReceivingMethodEntity[],
  pickupPoints: PickupPointEntity[],
): yup.ObjectSchema<ConfirmationFormData> =>
  yup.object({
    receivingMethod: yup
      .mixed<DeliveryMethodCode | ''>()
      .oneOf(
        methods.map((method) => method.methodCode),
        'Выберите способ получения',
      )
      .required('Выберите способ получения'),
    pickupPoint: yup
      .string()
      .defined()
      .when('receivingMethod', {
        is: DeliveryMethodCode.Pickup,
        then: (field) =>
          field.required('Выберите пункт выдачи').oneOf(
            pickupPoints.map((point) => point.uuid),
            'Выберите доступный пункт выдачи',
          ),
      }),
    deliveryAddress: yup
      .string()
      .trim()
      .defined()
      .when('receivingMethod', {
        is: DeliveryMethodCode.Courier,
        then: (field) => field.required('Укажите адрес доставки'),
      }),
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
