'use client';

import React from 'react';

import { NavLink, useLoaderData, useRevalidate } from '@sellgar/app/next';
import { Button, Typography } from '@sellgar/kit';

import { CartRoute, OrderRoute } from '@library/navigation';

import { CheckoutControllerInterface } from '../classes/controller/checkout/checkout-controller.interface';
import { ConfirmationForm } from './confirmation-form';
import s from './default.module.css';

export const ModuleView: React.FC = () => {
  const { order } = useLoaderData(CheckoutControllerInterface);
  const revalidate = useRevalidate(CheckoutControllerInterface);

  return (
    <div className={s.page}>
      <NavLink navigation={(navigate) => navigate.to(CartRoute)}>
        {({ anchor }) => (
          <a {...anchor} className={s.link}>
            Вернуться в корзину
          </a>
        )}
      </NavLink>
      <Typography size="h4" weight="semi-bold">
        <h1>Оформление заказа</h1>
      </Typography>
      {order.status !== 'draft' ? (
        <section className={s.panel}>
          <Typography size="body-s" weight="regular">
            <p>
              {order.paymentDueAt !== null
                ? 'Заказ подтверждён.'
                : order.status === 'rejected' || order.status === 'rejecting'
                  ? 'Не удалось подтвердить заказ. Выбранные товары остались в корзине.'
                  : 'Подтверждаем заказ. Страница оплаты будет доступна после завершения оформления.'}
            </p>
          </Typography>
          {order.paymentDueAt !== null ? (
            <NavLink
              navigation={(navigate) => navigate.to(OrderRoute, { params: { externalUuid: order.externalUuid } })}
            >
              {({ anchor }) => (
                <a {...anchor} className={s.link}>
                  Открыть заказ
                </a>
              )}
            </NavLink>
          ) : order.status === 'confirming' || order.status === 'rejecting' ? (
            <Button
              type="button"
              size="sm"
              style="secondary"
              inProcess={revalidate.inProcess}
              onClick={() => void revalidate().catch(() => undefined)}
            >
              Проверить состояние
            </Button>
          ) : null}
        </section>
      ) : (
        <ConfirmationForm />
      )}
    </div>
  );
};
