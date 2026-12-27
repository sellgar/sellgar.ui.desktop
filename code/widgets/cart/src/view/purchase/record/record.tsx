'use client';

import React from 'react';

import { Button, ToolTip, Typography } from '@sellgar/kit';
import { InformationLineIcon } from '@sellgar/kit/icons';

import type { CartItemEntity, StoreAccountingRecordEntity } from '@library/domain';

import { getClarifications, getRecordPrice } from '../../formatter/record.formatter';
import { RecordAction } from '../../record-action';
import s from './default.module.css';

interface IProps {
  record: StoreAccountingRecordEntity;
  item?: CartItemEntity;
  busy?: boolean;
  disabled?: boolean;
  loading?: boolean;
  pendingAction?: 'increase' | 'decrease' | null;
  onChange(recordUuid: string, quantity: number): void;
}

export const Record: React.FC<IProps> = (props) => {
  const clarifications = getClarifications(props.record).join(' · ');
  const name = clarifications || props.record.article;

  return (
    <div className={s.wrapper} role="group" aria-label={name}>
      {clarifications ? (
        <div className={s.details}>
          <Typography size="caption-l" weight="medium">
            <p className={s.name}>{clarifications}</p>
          </Typography>
        </div>
      ) : null}
      <Typography size="body-s" weight="semi-bold">
        <p className={s.price}>{getRecordPrice(props.record)}</p>
      </Typography>
      <div className={s.action}>
        <div className={s.control}>
          <RecordAction
            name={name}
            record={props.record}
            item={props.item}
            busy={props.busy}
            disabled={props.disabled}
            loading={props.loading}
            pendingAction={props.pendingAction}
            onChange={props.onChange}
            showAddButton={false}
          />
        </div>
        <ToolTip placement="top" size="sm">
          <ToolTip.Trigger>
            <Button.Icon
              type="button"
              size="xs"
              style="ghost"
              leadIcon={<InformationLineIcon />}
              aria-label={`Артикул: ${props.record.article}`}
            />
          </ToolTip.Trigger>
          <ToolTip.Content>
            <ToolTip.Content.Label>Артикул</ToolTip.Content.Label>
            <ToolTip.Content.Caption>{props.record.article}</ToolTip.Content.Caption>
          </ToolTip.Content>
        </ToolTip>
      </div>
    </div>
  );
};
