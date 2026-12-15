import React from 'react';

import type { OrderEntity } from '@library/domain';

import s from './default.module.css';
import { OrderItem } from './order-item';

interface IProps {
  order: OrderEntity;
}
export const OrderItems: React.FC<IProps> = (props) => (
  <ul className={s.list} aria-label="Состав заказа">
    {props.order.snapshot.items.map((item) => {
      const state = props.order.management.items.find((value) => value.recordUuid === item.recordUuid);

      if (!state) throw new Error('Order item state is missing');

      return <OrderItem key={item.recordUuid} item={item} state={state} />;
    })}
  </ul>
);
