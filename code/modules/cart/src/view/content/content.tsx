'use client';

import React from 'react';

import { NavLink, reactive, useModuleReady, useSubmit } from '@sellgar/app/next';
import { Button, Checkbox, Typography } from '@sellgar/kit';

import { formatMoney } from '@library/design';
import type { CartEntity } from '@library/domain';
import { CatalogRoute } from '@library/navigation';

import { CreateOrderControllerInterface } from '../../classes/controller/create-order/create-order-controller.interface';
import { CartSelectionError } from '../../classes/controller/create-order/error/cart-selection.error';
import { CartQuantityControllerInterface } from '../../classes/controller/quantity/cart-quantity-controller.interface';
import s from '../default.module.css';
import { Item } from '../item';
import { selectedTotal } from '../selection/selected-total';

interface IProps {
  readonly cart: CartEntity;
}

export const Content: React.FC<IProps> = reactive(({ cart }) => {
  const ready = useModuleReady();
  const submit = useSubmit(CreateOrderControllerInterface);
  const quantity = useSubmit(CartQuantityControllerInterface);
  const [excluded, setExcluded] = React.useState<ReadonlySet<string>>(() => new Set());
  const available = cart.items.filter((item) => item.canCheckout);
  const selected = available.filter((item) => !excluded.has(item.recordUuid));
  const selectedRecordUuids = selected.map((item) => item.recordUuid);
  const availableCount = available.length;
  const total = selectedTotal(selected);
  const locked = !ready || submit.inProcess || quantity.inProcess;
  const changeSelection = (recordUuid: string, checked: boolean) => {
    setExcluded((previous) => {
      const next = new Set(previous);

      if (checked) next.delete(recordUuid);
      else next.add(recordUuid);

      return next;
    });
  };

  return (
    <div className={s.page}>
      <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
        {({ anchor }) => (
          <a {...anchor} className={s.link}>
            Продолжить покупки
          </a>
        )}
      </NavLink>
      <Typography size="h4" weight="semi-bold">
        <h1>Корзина</h1>
      </Typography>
      {cart.items.length === 0 ? (
        <section className={s.panel}>
          <Typography size="h6" weight="semi-bold">
            <h2>В корзине пока пусто</h2>
          </Typography>
          <Typography size="body-s" weight="regular">
            <p>Добавьте товары из каталога.</p>
          </Typography>
        </section>
      ) : (
        <div className={s.layout}>
          <section className={s.panel}>
            <Checkbox
              size="sm"
              label="Выбрать доступные товары"
              checked={selectedRecordUuids.length === availableCount && availableCount > 0}
              isIndeterminate={selectedRecordUuids.length > 0 && selectedRecordUuids.length < availableCount}
              disabled={locked || availableCount === 0}
              onChange={(event) =>
                setExcluded(event.target.checked ? new Set() : new Set(available.map((item) => item.recordUuid)))
              }
            />
            <ul className={s.items} aria-label="Товары в корзине">
              {cart.items.map((item) => (
                <Item
                  key={item.recordUuid}
                  item={item}
                  cart={cart}
                  currencyCode={cart.currencyCode}
                  checked={selectedRecordUuids.includes(item.recordUuid)}
                  locked={locked}
                  onSelect={(selected) => changeSelection(item.recordUuid, selected)}
                />
              ))}
            </ul>
          </section>
          <aside className={`${s.panel} ${s.summary}`}>
            <Typography size="h6" weight="semi-bold">
              <h2>К оформлению</h2>
            </Typography>
            <Typography size="body-s" weight="regular">
              <p>Выбрано позиций: {selectedRecordUuids.length}</p>
            </Typography>
            <div className={s.total} aria-live="polite" aria-atomic={true} aria-busy={quantity.inProcess}>
              <Typography size="body-s" weight="regular">
                <span>Итого</span>
              </Typography>
              <Typography size="h6" weight="semi-bold">
                <span>{total !== null ? formatMoney(total, cart.currencyCode) : '—'}</span>
              </Typography>
            </div>
            <Button
              type="button"
              target="info"
              inProcess={submit.inProcess}
              disabled={locked || selectedRecordUuids.length === 0}
              onClick={() => {
                void submit({ cart, recordUuids: selectedRecordUuids }).catch(() => undefined);
              }}
            >
              Перейти к оформлению
            </Button>
            {submit.error ? (
              <Typography size="caption-l" weight="regular">
                <p role="alert">
                  {submit.error instanceof CartSelectionError
                    ? submit.error.message
                    : 'Не удалось перейти к оформлению. Проверьте выбранные товары и попробуйте ещё раз.'}
                </p>
              </Typography>
            ) : null}
            <Typography size="caption-l" weight="regular">
              <p className={s.secondary}>
                На следующем шаге проверьте состав и итоговую сумму. Не выбранные товары останутся в корзине.
              </p>
            </Typography>
          </aside>
        </div>
      )}
    </div>
  );
});
