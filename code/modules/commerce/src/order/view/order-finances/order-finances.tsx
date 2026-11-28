import React from 'react';

import { useLoaderData } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import { formatMoney } from '../../../presentation/format-money';
import { OrderControllerInterface } from '../../classes/controller/order/order-controller.interface';
import s from './default.module.css';

export const OrderFinances: React.FC = () => {
  const { order } = useLoaderData(OrderControllerInterface);

  if (!order) throw new Error('Order finances require a loaded order');

  return (
    <div className={s.finances}>
      {order.management.currentTotal !== order.snapshot.itemsTotal ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.row}>
            <span>Первоначальная сумма</span>
            <span>{formatMoney(order.snapshot.itemsTotal, order.snapshot.currencyCode)}</span>
          </p>
        </Typography>
      ) : null}
      {order.management.paidAmount !== '0.00' ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.row}>
            <span>Оплачено</span>
            <span>{formatMoney(order.management.paidAmount, order.snapshot.currencyCode)}</span>
          </p>
        </Typography>
      ) : null}
      {order.management.refundedAmount !== '0.00' ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.row}>
            <span>Возвращено</span>
            <span>{formatMoney(order.management.refundedAmount, order.snapshot.currencyCode)}</span>
          </p>
        </Typography>
      ) : null}
      {order.management.refundPendingAmount !== '0.00' ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.row} role="status">
            <span>Возврат обрабатывается</span>
            <span>{formatMoney(order.management.refundPendingAmount, order.snapshot.currencyCode)}</span>
          </p>
        </Typography>
      ) : null}
      {order.management.refundDueAmount !== '0.00' ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.row}>
            <span>К возврату</span>
            <span>{formatMoney(order.management.refundDueAmount, order.snapshot.currencyCode)}</span>
          </p>
        </Typography>
      ) : null}
    </div>
  );
};
