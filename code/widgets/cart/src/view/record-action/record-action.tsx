import React from 'react';

import { reactive } from '@sellgar/app/next';
import { Button, QuantityStepper } from '@sellgar/kit';
import { ShoppingCart2LineIcon } from '@sellgar/kit/icons';

import type { CartItemEntity, StoreAccountingRecordEntity } from '@library/domain';

import s from './default.module.css';

interface IProps {
  name: string;
  record: StoreAccountingRecordEntity;
  item?: CartItemEntity;
  busy?: boolean;
  disabled?: boolean;
  loading?: boolean;
  showAddButton?: boolean;
  pendingAction?: 'increase' | 'decrease' | null;
  onChange(recordUuid: string, quantity: number): void;
}

export const RecordAction: React.FC<IProps> = reactive((props) => {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const counterRef = React.useRef<HTMLDivElement>(null);
  const focusAfterChange = React.useRef(false);
  const quantity = props.item?.quantity ?? 0;
  const canIncrease =
    !props.disabled &&
    !props.busy &&
    Boolean(props.record.currentPrice) &&
    (props.item?.canIncrease ?? props.record.inventory.available > 0);
  const canDecrease =
    !props.disabled &&
    !props.busy &&
    Boolean(props.item && (quantity === 1 ? props.item.canRemove : props.item.canDecrease));
  const change = (value: number) => {
    focusAfterChange.current = true;
    props.onChange(props.record.uuid, value);
  };

  React.useLayoutEffect(() => {
    if (!focusAfterChange.current) return;

    (quantity > 0 ? counterRef.current : buttonRef.current)?.focus({ preventScroll: true });
    focusAfterChange.current = false;
  }, [quantity]);

  return (
    <div className={s.wrapper} role="group" aria-label={`Покупка: ${props.name}`}>
      {quantity > 0 ? (
        <div className={s.added}>
          {props.showAddButton !== false ? (
            <div className={s.button}>
              <Button
                type="button"
                size="sm"
                style="secondary"
                target="info"
                leadIcon={<ShoppingCart2LineIcon />}
                disabled={!canIncrease}
                aria-label={`${props.name}. Добавить в корзину`}
                onClick={() => {
                  if (canIncrease) change(quantity + 1);
                }}
              >
                В корзину
              </Button>
            </div>
          ) : null}
          <div
            ref={counterRef}
            className={s.counter}
            role="spinbutton"
            tabIndex={0}
            aria-label={`Количество ${props.name} в корзине`}
            aria-valuenow={quantity}
            aria-valuemin={0}
            aria-valuemax={Math.max(quantity, props.item?.availableQuantity ?? quantity)}
            aria-disabled={props.disabled || props.busy || (!canIncrease && !canDecrease)}
            aria-busy={props.loading}
            onKeyDown={(event) => {
              if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                event.preventDefault();
                if (event.key === 'ArrowUp' && canIncrease) change(quantity + 1);

                if (event.key === 'ArrowDown' && canDecrease) change(quantity - 1);
              }
            }}
          >
            <QuantityStepper
              size="md"
              outline={true}
              value={quantity}
              leftActionType={quantity === 1 ? 'delete' : 'subtract'}
              leftActionDisabled={!canDecrease}
              rightActionDisabled={!canIncrease}
              loadingAction={props.loading ? (props.pendingAction === 'decrease' ? 'left' : 'right') : undefined}
              onLeftActionClick={() => {
                if (canDecrease) change(quantity - 1);
              }}
              onRightActionClick={() => {
                if (canIncrease) change(quantity + 1);
              }}
            />
          </div>
        </div>
      ) : (
        <Button
          ref={buttonRef}
          type="button"
          size="sm"
          style="secondary"
          target="info"
          leadIcon={<ShoppingCart2LineIcon />}
          disabled={!canIncrease}
          inProcess={props.loading}
          aria-label={`${props.name}. Добавить в корзину`}
          onClick={() => {
            if (canIncrease) change(1);
          }}
        >
          В корзину
        </Button>
      )}
    </div>
  );
});
