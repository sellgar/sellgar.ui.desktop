'use client';

import React from 'react';

import { NavLink, reactive, useLoaderData, useModuleReady, useSubmit } from '@sellgar/app/next';
import { LinkTypography, QuantityStepper, Typography } from '@sellgar/kit';
import { ImageLineIcon } from '@sellgar/kit/icons';

import { Image } from '@library/design';
import type { CartItemEntity } from '@library/domain';
import { OfferRoute } from '@library/navigation';

import { CartControllerInterface } from '../../../../classes/controller/cart/cart-controller.interface';
import { CartQuantityControllerInterface } from '../../../../classes/controller/quantity/cart-quantity-controller.interface';
import { formatMoney } from '../../formatter/cart.formatter';
import s from './default.module.css';

interface IProps {
  item: CartItemEntity;
  currencyCode: string;
  onNavigate(): void;
  onRemoved(): void;
}

export const Item: React.FC<IProps> = reactive((props) => {
  const cart = useLoaderData(CartControllerInterface);
  const [direction, setDirection] = React.useState<'left' | 'right'>('right');
  const [activeRecordUuid, setActiveRecordUuid] = React.useState<string | null>(null);
  const ready = useModuleReady();
  const submit = useSubmit(CartQuantityControllerInterface);
  const item = props.item;
  const name = item.productName ?? 'Товар';
  const parameters = [item.variantName, ...item.clarifications].filter(Boolean).join(' · ');
  const active = activeRecordUuid === item.recordUuid;
  const loading = submit.inProcess && active;
  const canDecrease = item.quantity === 1 ? item.canRemove : item.canDecrease;
  const changeQuantity = (quantity: number) => {
    if (!ready || submit.inProcess || !cart) return;

    setDirection(quantity < item.quantity ? 'left' : 'right');
    setActiveRecordUuid(item.recordUuid);

    void submit({ cart, recordUuid: item.recordUuid, quantity })
      .then((applied) => {
        if (applied && quantity === 0) props.onRemoved();
      })
      .catch(() => undefined);
  };

  return (
    <li className={s.wrapper}>
      <div className={s.preview} aria-hidden="true">
        {item.imageUrl ? <Image src={item.imageUrl} sizes="48px" alt="" /> : <ImageLineIcon />}
      </div>
      <div className={s.details}>
        {item.canOpenProduct && item.offerUuid ? (
          <LinkTypography>
            <Typography size="caption-l" weight="medium">
              <NavLink navigation={(navigate) => navigate.to(OfferRoute, { params: { uuid: item.offerUuid! } })}>
                {({ anchor }) => (
                  <a
                    {...anchor}
                    className={s.name}
                    title={name}
                    onClick={(event) => {
                      props.onNavigate();
                      anchor.onClick(event);
                    }}
                  >
                    {name}
                  </a>
                )}
              </NavLink>
            </Typography>
          </LinkTypography>
        ) : (
          <Typography size="caption-l" weight="medium">
            <span className={s.name} title={name}>
              {name}
            </span>
          </Typography>
        )}
        {parameters ? (
          <Typography size="caption-l" weight="regular">
            <p className={s.caption} title={parameters}>
              {parameters}
            </p>
          </Typography>
        ) : null}
        {item.message ? (
          <Typography size="caption-l" weight="regular">
            <p className={s.message}>{item.message}</p>
          </Typography>
        ) : null}
      </div>
      <div className={s.purchase}>
        <Typography size="caption-l" weight="medium">
          <span className={s.amount}>{formatMoney(item.subtotal, props.currencyCode)}</span>
        </Typography>
        <div className={s.quantity}>
          <div
            className={s.counter}
            role="spinbutton"
            tabIndex={0}
            aria-label={`Количество ${name}${parameters ? `. ${parameters}` : ''} в корзине`}
            aria-valuenow={item.quantity}
            aria-valuemin={0}
            aria-valuemax={Math.max(item.quantity, item.availableQuantity ?? item.quantity)}
            aria-disabled={!ready || submit.inProcess || (!canDecrease && !item.canIncrease)}
            aria-busy={loading}
            onKeyDown={(event) => {
              if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                event.preventDefault();
                if (event.key === 'ArrowUp' && item.canIncrease) changeQuantity(item.quantity + 1);

                if (event.key === 'ArrowDown' && canDecrease) changeQuantity(item.quantity - 1);
              }
            }}
          >
            <QuantityStepper
              size="sm"
              outline={true}
              value={item.quantity}
              leftActionType={item.quantity === 1 ? 'delete' : 'subtract'}
              leftActionDisabled={!ready || !canDecrease || (submit.inProcess && !active)}
              rightActionDisabled={!ready || !item.canIncrease || (submit.inProcess && !active)}
              loadingAction={loading ? direction : undefined}
              onLeftActionClick={() => {
                if (canDecrease) changeQuantity(item.quantity - 1);
              }}
              onRightActionClick={() => {
                if (item.canIncrease) changeQuantity(item.quantity + 1);
              }}
            />
          </div>
          <Typography size="caption-m" weight="regular">
            <span className={s['unit-price']}>
              × {item.price ? formatMoney(item.price.value, item.price.currencyCode) : 'цена уточняется'}
            </span>
          </Typography>
        </div>
      </div>
    </li>
  );
});
