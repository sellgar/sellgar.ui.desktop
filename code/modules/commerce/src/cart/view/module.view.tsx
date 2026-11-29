'use client';

import React from 'react';

import { Link, useApplicationState, useController, useModuleReady, useSubmit } from '@sellgar/app/next';
import { Button, Checkbox, Typography } from '@sellgar/kit';

import { CartApplicationState } from '@widget/cart';

import { formatMoney } from '../../presentation/format-money';
import { CartControllerInterface } from '../classes/controller/cart/cart-controller.interface';
import s from './default.module.css';
import { Item } from './item';

export const ModuleView: React.FC = () => {
  const state = useApplicationState(CartApplicationState);
  const ready = useModuleReady();
  const submit = useSubmit(CartControllerInterface);
  const controller = useController(CartControllerInterface);
  const [excluded, setExcluded] = React.useState<string[]>([]);
  const cart = state.cart;
  const selected = cart?.items.filter((item) => item.canCheckout && !excluded.includes(item.recordUuid)) ?? [];
  const available = cart?.items.filter((item) => item.canCheckout) ?? [];
  const selectedTotal = controller.getSelectionTotal(selected);

  return (
    <div className={s.page}>
      <Link className={s.link} href="/">
        Продолжить покупки
      </Link>
      <Typography size="h4" weight="semi-bold">
        <h1>Корзина</h1>
      </Typography>
      {state.failedToLoad ? (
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
              checked={selected.length === available.length && available.length > 0}
              isIndeterminate={selected.length > 0 && selected.length < available.length}
              disabled={submit.inProcess || available.length === 0}
              onChange={(event) => setExcluded(event.target.checked ? [] : available.map((item) => item.recordUuid))}
            />
            <ul className={s.items} aria-label="Товары в корзине">
              {cart.items.map((item) => (
                <Item
                  key={item.recordUuid}
                  item={item}
                  currencyCode={cart.currencyCode}
                  checked={selected.some((entry) => entry.recordUuid === item.recordUuid)}
                  locked={submit.inProcess}
                  onSelect={(checked) =>
                    setExcluded((current) =>
                      checked ? current.filter((uuid) => uuid !== item.recordUuid) : [...current, item.recordUuid],
                    )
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
              <p>Выбрано позиций: {selected.length}</p>
            </Typography>
            <div className={s.total} aria-live="polite" aria-atomic={true} aria-busy={state.busy}>
              <Typography size="body-s" weight="regular">
                <span>Итого</span>
              </Typography>
              <Typography size="h6" weight="semi-bold">
                <span>{selectedTotal !== null ? formatMoney(selectedTotal, cart.currencyCode) : '—'}</span>
              </Typography>
            </div>
            <Button
              type="button"
              target="info"
              inProcess={submit.inProcess}
              disabled={!ready || state.busy || selected.length === 0}
              onClick={() => {
                void submit({ recordUuids: selected.map((item) => item.recordUuid) }).catch(() => undefined);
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
