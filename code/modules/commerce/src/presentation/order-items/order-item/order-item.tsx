import React from 'react';

import { Typography } from '@sellgar/kit';

import type { OrderEntity, OrderItemEntity } from '@library/domain';

import { formatMoney } from '../../format-money';
import s from './default.module.css';

interface IProps {
  item: OrderItemEntity;
  state: OrderEntity['management']['items'][number];
}

export const OrderItem: React.FC<IProps> = (props) => (
  <li className={s.item}>
    <div className={s.details}>
      <Typography size="body-s" weight="medium">
        <p>{props.item.productName}</p>
      </Typography>
      <Typography size="caption-l" weight="regular">
        <p className={s.secondary}>
          {[props.item.variantName, ...props.item.clarifications].filter(Boolean).join(' · ')}
        </p>
      </Typography>
      <Typography size="caption-l" weight="regular">
        <p className={s.secondary}>
          {props.state.quantity} шт. × {formatMoney(props.item.unitPrice.value, props.item.unitPrice.currencyCode)}
        </p>
      </Typography>
      {props.state.cancelledQuantity > 0 ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.secondary}>Исключено из заказа: {props.state.cancelledQuantity} шт.</p>
        </Typography>
      ) : null}
      {props.state.fulfilledQuantity > 0 ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.secondary}>Получено: {props.state.fulfilledQuantity} шт.</p>
        </Typography>
      ) : null}
      {props.state.returnedQuantity > 0 ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.secondary}>Оформлен возврат: {props.state.returnedQuantity} шт.</p>
        </Typography>
      ) : null}
    </div>
    <Typography size="body-s" weight="semi-bold">
      <span className={s.amount}>{formatMoney(props.state.subtotal, props.item.unitPrice.currencyCode)}</span>
    </Typography>
  </li>
);
