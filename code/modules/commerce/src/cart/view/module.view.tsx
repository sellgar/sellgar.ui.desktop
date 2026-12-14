'use client';

import React from 'react';

import {
  NavLink,
  useApplicationState,
  useLoaderData,
  useModuleReady,
  useRevalidate,
  useSubmit,
} from '@sellgar/app/next';
import { Button, Checkbox, Typography } from '@sellgar/kit';

import { CartApplicationState } from '@widget/cart';

import { CatalogRoute } from '@library/navigation';

import { formatMoney } from '../../presentation/format-money';
import { CartControllerInterface } from '../classes/controller/cart/cart-controller.interface';
import { CartSelectionControllerInterface } from '../classes/controller/selection/cart-selection-controller.interface';
import s from './default.module.css';
import { Item } from './item';

export const ModuleView: React.FC = () => {
  const state = useApplicationState(CartApplicationState);
  const ready = useModuleReady();
  const submit = useSubmit(CartControllerInterface);
  const selection = useLoaderData(CartSelectionControllerInterface);
  const changeSelection = useSubmit(CartSelectionControllerInterface);
  const revalidate = useRevalidate(CartSelectionControllerInterface);
  const { cart, selectedRecordUuids, availableCount, total } = selection;
  const locked = !ready || submit.inProcess || changeSelection.inProcess || revalidate.inProcess || state.busy;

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
      {selection.failedToLoad ? (
        <Typography size="body-s" weight="regular">
          <p role="alert">Не удалось загрузить корзину. Обновите страницу.</p>
        </Typography>
      ) : !cart ? (
        <Typography size="body-s" weight="regular">
          <p role="status">Загружаем корзину…</p>
        </Typography>
      ) : cart.items.length === 0 ? (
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
              onChange={(event) => void changeSelection({ target: 'all', selected: event.target.checked })}
            />
            <ul className={s.items} aria-label="Товары в корзине">
              {cart.items.map((item) => (
                <Item
                  key={item.recordUuid}
                  item={item}
                  currencyCode={cart.currencyCode}
                  checked={selectedRecordUuids.includes(item.recordUuid)}
                  locked={locked}
                  onSelect={(selected) =>
                    void changeSelection({ target: 'item', recordUuid: item.recordUuid, selected })
                  }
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
            <div className={s.total} aria-live="polite" aria-atomic={true} aria-busy={state.busy}>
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
                void submit({ recordUuids: selectedRecordUuids }).catch(() => undefined);
              }}
            >
              Перейти к оформлению
            </Button>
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
};
