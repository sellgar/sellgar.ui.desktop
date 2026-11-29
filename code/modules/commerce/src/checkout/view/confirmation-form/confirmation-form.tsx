'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { useLoaderData, useModuleReady, useSubmit } from '@sellgar/app/next';
import { Button, Typography } from '@sellgar/kit';

import { formatMoney } from '../../../presentation/format-money';
import { OrderItems } from '../../../presentation/order-items';
import { CheckoutControllerInterface } from '../../classes/controller/checkout/checkout-controller.interface';
import s from './default.module.css';
import { EmailField } from './email-field';
import { schema } from './form.schema';
import type { ConfirmationFormData } from './form.types';
import { PhoneField } from './phone-field';

export const ConfirmationForm: React.FC = () => {
  const order = useLoaderData(CheckoutControllerInterface);
  const ready = useModuleReady();
  const submit = useSubmit(CheckoutControllerInterface);
  const form = ReactHookForm.useForm<ConfirmationFormData>({
    defaultValues: { email: '', phone: '' },
    resolver: yupResolver(schema),
  });
  const handleSubmit = form.handleSubmit((values) => submit({ email: values.email, phone: `+${values.phone}` }));

  return (
    <ReactHookForm.FormProvider {...form}>
      <form className={s.layout} noValidate={true} onSubmit={handleSubmit}>
        <section className={s.panel}>
          <Typography size="h6" weight="semi-bold">
            <h2>Проверьте состав</h2>
          </Typography>
          <OrderItems order={order} />
          <div className={s.field}>
            <PhoneField />
          </div>
          <div className={s.field}>
            <EmailField />
          </div>
        </section>
        <aside className={`${s.panel} ${s.summary}`}>
          <Typography size="body-s" weight="medium">
            <p>{order.snapshot.shop.name}</p>
          </Typography>
          <div className={s.total}>
            <Typography size="body-s" weight="regular">
              <span>Итого</span>
            </Typography>
            <Typography size="h6" weight="semi-bold">
              <span>{formatMoney(order.snapshot.itemsTotal, order.snapshot.currencyCode)}</span>
            </Typography>
          </div>
          <Button type="submit" target="info" disabled={!ready} inProcess={submit.inProcess}>
            Подтвердить заказ
          </Button>
          <Typography size="caption-l" weight="regular">
            <p className={s.secondary}>
              После подтверждения проверим наличие и зарезервируем товары. Оплата — следующим шагом.
            </p>
          </Typography>
          <Typography size="caption-l" weight="regular">
            <p className={s.secondary}>Это тестовый заказ. Реальные деньги не списываются.</p>
          </Typography>
        </aside>
      </form>
    </ReactHookForm.FormProvider>
  );
};
