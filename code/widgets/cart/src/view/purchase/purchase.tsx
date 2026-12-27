'use client';

import React from 'react';

import { reactive } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import type { StoreAccountingRecordEntity } from '@library/domain';

import { useCartContext } from '../context/use-cart-context';
import s from './default.module.css';
import { Record } from './record';

interface IProps {
  records: readonly StoreAccountingRecordEntity[];
}

export const CartPurchase: React.FC<IProps> = reactive((props) => {
  const { cart, ready, pending, change } = useCartContext();
  const hasClarifications = props.records.some((record) => record.clarifications.length > 0);

  return (
    <section className={s.wrapper} aria-label="Добавление товара в корзину">
      <div className={`${s.options} ${hasClarifications ? s.clarified : ''}`}>
        {props.records.map((record) => (
          <Record
            key={record.uuid}
            record={record}
            item={cart?.items?.find((item) => item.recordUuid === record.uuid)}
            busy={pending.has(record.uuid)}
            disabled={!ready}
            pendingAction={pending.get(record.uuid)}
            loading={pending.has(record.uuid)}
            onChange={change}
          />
        ))}
      </div>
      {props.records.length === 0 ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.hint}>Нет в наличии</p>
        </Typography>
      ) : null}
    </section>
  );
});
