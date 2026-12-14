'use client';

import React from 'react';

import { NavLink, useApplicationState, useModuleReady, useSubmit } from '@sellgar/app/next';
import { Checkbox, QuantityStepper, Typography } from '@sellgar/kit';

import type { CartItemEntity } from '@library/domain';
import { CartApplicationState, CartQuantityControllerInterface } from '@widget/cart';

import { OfferRoute } from '@library/navigation';

import { formatMoney } from '../../../presentation/format-money';
import s from './default.module.css';

interface IProps {
  item: CartItemEntity;
  currencyCode: string;
  checked: boolean;
  locked: boolean;
  onSelect(checked: boolean): void;
}
export const Item: React.FC<IProps> = (props) => {
  const state = useApplicationState(CartApplicationState);
  const ready = useModuleReady();
  const submit = useSubmit(CartQuantityControllerInterface);
  const item = props.item;
  const loading = submit.inProcess && state.activeRecordUuid === item.recordUuid;
  const change = (quantity: number) => {
    if (ready && !submit.inProcess && !props.locked) void submit({ recordUuid: item.recordUuid, quantity });
  };

  return (
    <li className={s.item}>
      <Checkbox
        size="sm"
        aria-label={`Выбрать ${item.productName ?? 'товар'}`}
        checked={props.checked}
        disabled={!item.canCheckout || !ready || props.locked || submit.inProcess}
        onChange={(event) => props.onSelect(event.target.checked)}
      />
      <div className={s.details}>
        <Typography size="body-s" weight="medium">
          {item.canOpenProduct && item.offerUuid ? (
            <NavLink navigation={(navigate) => navigate.to(OfferRoute, { params: { uuid: item.offerUuid! } })}>
              {({ anchor }) => (
                <a {...anchor} className={s.link}>
                  {item.productName}
                </a>
              )}
            </NavLink>
          ) : (
            <p>{item.productName ?? 'Товар'}</p>
          )}
        </Typography>
        <Typography size="caption-l" weight="regular">
          <p className={s.secondary}>{[item.variantName, ...item.clarifications].filter(Boolean).join(' · ')}</p>
        </Typography>
        {item.message ? (
          <Typography size="caption-l" weight="regular">
            <p className={s.secondary}>{item.message}</p>
          </Typography>
        ) : null}
      </div>
      <div className={s.purchase}>
        <Typography size="body-s" weight="semi-bold">
          <span>{item.subtotal ? formatMoney(item.subtotal, props.currencyCode) : 'Недоступен'}</span>
        </Typography>
        <div
          role="spinbutton"
          tabIndex={0}
          aria-label={`Количество ${item.productName ?? 'товара'} в корзине`}
          aria-valuenow={item.quantity}
          aria-valuemin={0}
          aria-valuemax={Math.max(item.quantity, item.availableQuantity ?? item.quantity)}
          aria-disabled={
            !ready || props.locked || submit.inProcess || (!item.canIncrease && !item.canDecrease && !item.canRemove)
          }
          aria-busy={loading}
          onKeyDown={(event) => {
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault();
              if (event.key === 'ArrowUp' && item.canIncrease) change(item.quantity + 1);

              if (event.key === 'ArrowDown' && (item.quantity === 1 ? item.canRemove : item.canDecrease))
                change(item.quantity - 1);
            }
          }}
        >
          <QuantityStepper
            size="sm"
            outline={true}
            value={item.quantity}
            leftActionType={item.quantity === 1 ? 'delete' : 'subtract'}
            leftActionDisabled={
              !ready ||
              props.locked ||
              (submit.inProcess && !loading) ||
              (item.quantity === 1 ? !item.canRemove : !item.canDecrease)
            }
            rightActionDisabled={!ready || props.locked || (submit.inProcess && !loading) || !item.canIncrease}
            loadingAction={loading ? (state.pendingAction === 'decrease' ? 'left' : 'right') : undefined}
            onLeftActionClick={() => change(item.quantity - 1)}
            onRightActionClick={() => change(item.quantity + 1)}
          />
        </div>
      </div>
    </li>
  );
};
