'use client';

import React from 'react';

import { Typography } from '@sellgar/kit';

import type { CartItemEntity, StoreAccountingRecordEntity } from '@library/domain';

import { getClarifications, getRecordPrice } from '../../formatter/record.formatter';
import { RecordAction } from '../../record-action';
import s from './default.module.css';

interface IProps {
  name: string;
  record: StoreAccountingRecordEntity;
  item: CartItemEntity;
  busy: boolean;
  disabled: boolean;
  loading: boolean;
  pendingAction?: 'increase' | 'decrease';
  onChange(recordUuid: string, quantity: number): void;
}

export const SelectedRecord: React.FC<IProps> = (props) => {
  const label = getClarifications(props.record).join(' · ') || props.record.article;

  return (
    <div className={s.wrapper}>
      <div className={s.details}>
        <Typography size="caption-m" weight="medium">
          <p className={s.label}>{label}</p>
        </Typography>
        <Typography size="caption-m" weight="medium">
          <p className={s.price}>{getRecordPrice(props.record)}</p>
        </Typography>
      </div>
      <div className={s.control}>
        <RecordAction {...props} name={`${props.name} · ${label}`} showAddButton={false} />
      </div>
    </div>
  );
};
