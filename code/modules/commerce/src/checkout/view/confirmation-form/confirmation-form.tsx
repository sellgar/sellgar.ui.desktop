'use client';

import React from 'react';

import { useLoaderData, useModuleReady, useSubmit } from '@sellgar/app/next';
import { Button, Input, InputPhone2, Typography } from '@sellgar/kit';

import { formatMoney } from '../../../presentation/format-money';
import { OrderItems } from '../../../presentation/order-items';
import { CheckoutControllerInterface } from '../../classes/controller/checkout/checkout-controller.interface';
import s from './default.module.css';

export const ConfirmationForm: React.FC = () => {
  const [phone, setPhone] = React.useState('');
  const order = useLoaderData(CheckoutControllerInterface);
  const ready = useModuleReady();
  const submit = useSubmit(CheckoutControllerInterface);

  return (
    <form
      className={s.layout}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const email = data.get('email');

        if (typeof email === 'string') void submit({ email, phone: phone ? `+${phone}` : '' }).catch(() => undefined);
      }}
    >
      <section className={s.panel}>
        <Typography size="h6" weight="semi-bold">
          <h2>Проверьте состав</h2>
        </Typography>
        <OrderItems order={order} />
        <div className={s.field}>
          <Typography size="caption-l" weight="medium">
            <span id="checkout-phone-label">Телефон</span>
          </Typography>
          <InputPhone2
            id="checkout-phone"
            value={phone}
            onChange={setPhone}
            aria-labelledby="checkout-phone-label"
            aria-required={true}
            aria-describedby="checkout-phone-hint"
            disabled={submit.inProcess}
          />
          <Typography size="caption-l" weight="regular">
            <p id="checkout-phone-hint" className={s.secondary}>
              Для связи с менеджером и подтверждения заказа. Укажите номер с кодом страны.
            </p>
          </Typography>
        </div>
        <div className={s.field}>
          <Typography size="caption-l" weight="medium">
            <label htmlFor="checkout-email">Email</label>
          </Typography>
          <Input
            id="checkout-email"
            name="email"
            type="email"
            autoComplete="email"
            required={true}
            maxLength={254}
            placeholder="name@example.ru"
            aria-describedby="checkout-email-hint"
            disabled={submit.inProcess}
          />
          <Typography size="caption-l" weight="regular">
            <p id="checkout-email-hint" className={s.secondary}>
              Для ссылки на заказ и электронного чека.
            </p>
          </Typography>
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
  );
};
