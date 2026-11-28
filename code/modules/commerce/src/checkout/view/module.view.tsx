'use client';

import React from 'react';

import { Link, useLoaderData } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import { CheckoutControllerInterface } from '../classes/controller/checkout/checkout-controller.interface';
import { ConfirmationForm } from './confirmation-form';
import s from './default.module.css';

export const ModuleView: React.FC = () => {
  const order = useLoaderData(CheckoutControllerInterface);

  return (
    <div className={s.page}>
      <Link className={s.link} href="/cart">
        Вернуться в корзину
      </Link>
      <Typography size="h4" weight="semi-bold">
        <h1>Оформление заказа</h1>
      </Typography>
      {order.status !== 'draft' ? (
        <section className={s.panel}>
          <Typography size="body-s" weight="regular">
            <p>Этот заказ уже передан на обработку.</p>
          </Typography>
          <Link className={s.link} href={`/orders/${order.uuid}`}>
            Открыть заказ
          </Link>
        </section>
      ) : (
        <ConfirmationForm />
      )}
    </div>
  );
};
