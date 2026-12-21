'use client';

import React from 'react';
import { useFormContext } from 'react-hook-form';

import { useLoaderData } from '@sellgar/app/next';
import { Caption, Radio, Typography } from '@sellgar/kit';

import { DeliveryMethodCode } from '@library/domain';

import { CheckoutControllerInterface } from '../../../../classes/controller/checkout/checkout-controller.interface';
import type { ConfirmationFormData } from '../../form.types';
import s from './default.module.css';

export const MethodField: React.FC = () => {
  const { methods } = useLoaderData(CheckoutControllerInterface);
  const {
    register,
    formState: { errors, isSubmitting },
  } = useFormContext<ConfirmationFormData>();
  const error = errors.receivingMethod?.message;

  if (methods.length === 0)
    return (
      <Typography size="body-s" weight="regular">
        <p role="status">Магазин пока не настроил получение заказа. Оформление временно недоступно.</p>
      </Typography>
    );

  if (methods.length === 1)
    return (
      <Typography size="body-s" weight="medium">
        <p>{methods[0].name}</p>
      </Typography>
    );

  return (
    <fieldset
      className={s.wrapper}
      disabled={isSubmitting}
      aria-labelledby="checkout-receiving-title"
      aria-describedby={error ? 'checkout-receiving-error' : undefined}
    >
      <div className={s.options}>
        {methods.map((method) => (
          <Radio
            key={method.methodCode}
            {...register('receivingMethod')}
            value={method.methodCode}
            label={method.name}
            caption={
              method.methodCode === DeliveryMethodCode.Courier ? 'По указанному адресу' : 'В выбранном пункте выдачи'
            }
            aria-required={true}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'checkout-receiving-error' : undefined}
          />
        ))}
      </div>
      {error ? (
        <div id="checkout-receiving-error" role="alert">
          <Caption state="destructive" caption={error} />
        </div>
      ) : null}
    </fieldset>
  );
};
