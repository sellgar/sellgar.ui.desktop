'use client';

import React from 'react';

import { NavLink, reactive } from '@sellgar/app/next';
import { Checkbox, QuantityStepper, Typography } from '@sellgar/kit';
import { ImageLineIcon } from '@sellgar/kit/icons';

import { formatMoney, Image } from '@library/design';
import type { CartItemEntity } from '@library/domain';
import { OfferRoute } from '@library/navigation';
import { useCart } from '@widget/cart';

import s from './default.module.css';

interface IProps {
  item: CartItemEntity;
  currencyCode: string;
  checked: boolean;
  locked: boolean;
  onSelect(checked: boolean): void;
}
export const Item: React.FC<IProps> = reactive((props) => {
  const { ready, pending, change: changeQuantity } = useCart();
  const item = props.item;
  const busy = pending.has(item.recordUuid);
  const loading = busy;
  const direction = pending.get(item.recordUuid) === 'decrease' ? 'left' : 'right';
  const change = (quantity: number) => {
    if (!ready || busy || props.locked) return;

    void changeQuantity(item.recordUuid, quantity);
  };

  return (
    <li className={s.wrapper}>
      <Checkbox
        size="sm"
        aria-label={`Выбрать ${item.productName ?? 'товар'}`}
        checked={props.checked}
        disabled={!item.canCheckout || !ready || props.locked || busy}
        onChange={(event) => props.onSelect(event.target.checked)}
      />
      <div className={s.preview} aria-hidden="true">
        {item.imageUrl ? <Image src={item.imageUrl} sizes="(max-width: 480px) 64px, 80px" alt="" /> : <ImageLineIcon />}
      </div>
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
          aria-disabled={!ready || props.locked || busy || (!item.canIncrease && !item.canDecrease && !item.canRemove)}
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
              (busy && !loading) ||
              (item.quantity === 1 ? !item.canRemove : !item.canDecrease)
            }
            rightActionDisabled={!ready || props.locked || (busy && !loading) || !item.canIncrease}
            loadingAction={loading ? direction : undefined}
            onLeftActionClick={() => change(item.quantity - 1)}
            onRightActionClick={() => change(item.quantity + 1)}
          />
        </div>
      </div>
    </li>
  );
});
