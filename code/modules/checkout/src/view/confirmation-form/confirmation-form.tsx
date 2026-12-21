'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import cn from 'classnames';
import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { useLoaderData, useModuleReady, useSubmit } from '@sellgar/app/next';
import { Button, Typography } from '@sellgar/kit';

import { formatMoney } from '@library/design';
import { OrderItems } from '@page/order';

import { CheckoutControllerInterface } from '../../classes/controller/checkout/checkout-controller.interface';
import s from './default.module.css';
import { EmailField } from './email-field';
import { createSchema } from './form.schema';
import type { ConfirmationFormData } from './form.types';
import { PhoneField } from './phone-field';
import { ReceivingOptions } from './receiving-options';

export const ConfirmationForm: React.FC = () => {
  const { order, methods, pickupPoints } = useLoaderData(CheckoutControllerInterface);
  const ready = useModuleReady();
  const receivingAvailable = methods.length > 0;
  const submit = useSubmit(CheckoutControllerInterface);
  const form = ReactHookForm.useForm<ConfirmationFormData>({
    defaultValues: {
      email: '',
      phone: '',
      receivingMethod: methods.length === 1 ? methods[0].methodCode : '',
      pickupPoint: '',
      deliveryAddress: '',
    },
    resolver: yupResolver(createSchema(methods, pickupPoints)),
  });
  const handleSubmit = form.handleSubmit((values) => submit({ email: values.email, phone: `+${values.phone}` }));

  const summaryClassName = cn(s.panel, s.summary);

  return (
    <ReactHookForm.FormProvider {...form}>
      <form className={s.layout} noValidate={true} onSubmit={handleSubmit}>
        <div className={s.details}>
          <section className={s.panel} aria-labelledby="checkout-items-title">
            <Typography size="h6" weight="semi-bold">
              <h2 id="checkout-items-title">Состав заказа ({order.snapshot.items.length})</h2>
            </Typography>
            <OrderItems order={order} />
          </section>
          <section className={s.panel} aria-labelledby="checkout-receiving-title">
            <ReceivingOptions />
          </section>
          <section className={s.panel} aria-labelledby="checkout-contacts-title">
            <Typography size="h6" weight="semi-bold">
              <h2 id="checkout-contacts-title">Контакты</h2>
            </Typography>
            <div className={s.fields}>
              <PhoneField />
              <EmailField />
            </div>
          </section>
        </div>
        <aside className={summaryClassName} aria-labelledby="checkout-summary-title">
          <div className={s['summary-heading']}>
            <Typography size="h6" weight="semi-bold">
              <h2 id="checkout-summary-title">Ваш заказ</h2>
            </Typography>
            <Typography size="body-s" weight="regular">
              <p className={s.secondary}>{order.snapshot.shop.name}</p>
            </Typography>
          </div>
          <Typography size="body-s" weight="regular">
            <p className={s['item-count']}>Позиций в заказе: {order.snapshot.items.length}</p>
          </Typography>
          <div className={s.total}>
            <Typography size="body-s" weight="regular">
              <span>Итого</span>
            </Typography>
            <Typography size="h6" weight="semi-bold">
              <span>{formatMoney(order.snapshot.itemsTotal, order.snapshot.currencyCode)}</span>
            </Typography>
          </div>
          <Button type="submit" target="info" disabled={!ready || !receivingAvailable} inProcess={submit.inProcess}>
            Подтвердить заказ
          </Button>
          <Typography size="caption-l" weight="regular">
            <p className={s['summary-caption']}>Проверим наличие и зарезервируем товары. Оплата — следующим шагом.</p>
          </Typography>
        </aside>
      </form>
    </ReactHookForm.FormProvider>
  );
};
