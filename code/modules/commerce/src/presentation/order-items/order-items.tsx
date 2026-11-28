import React from 'react';

import { Typography } from '@sellgar/kit';

import type { OrderSnapshotEntity } from '@library/domain';

import { formatMoney } from '../format-money';
import s from './default.module.css';

interface IProps {
  snapshot: OrderSnapshotEntity;
}
export const OrderItems: React.FC<IProps> = (props) => (
  <ul className={s.list} aria-label="Состав заказа">
    {props.snapshot.items.map((item) => (
      <li key={item.recordUuid} className={s.item}>
        <div className={s.details}>
          <Typography size="body-s" weight="medium">
            <p>{item.productName}</p>
          </Typography>
          <Typography size="caption-l" weight="regular">
            <p className={s.secondary}>{[item.variantName, ...item.clarifications].filter(Boolean).join(' · ')}</p>
          </Typography>
          <Typography size="caption-l" weight="regular">
            <p className={s.secondary}>
              {item.quantity} шт. × {formatMoney(item.unitPrice.value, item.unitPrice.currencyCode)}
            </p>
          </Typography>
        </div>
        <Typography size="body-s" weight="semi-bold">
          <span className={s.amount}>{formatMoney(item.subtotal, props.snapshot.currencyCode)}</span>
        </Typography>
      </li>
    ))}
  </ul>
);
