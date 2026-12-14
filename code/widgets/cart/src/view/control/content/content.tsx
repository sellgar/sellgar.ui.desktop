'use client';

import React from 'react';

import { NavLink, useApplicationState, useDependency } from '@sellgar/app/next';
import { NavigateServiceInterface } from '@sellgar/app';
import { Button, LinkTypography, Scrollbar, Typography } from '@sellgar/kit';
import { ArrowRightLineIcon, CloseLineIcon } from '@sellgar/kit/icons';

import { CartRoute, CatalogRoute } from '@library/navigation';

import { CartApplicationState } from '../../../cart.state';
import { formatMoney } from '../formatter/cart.formatter';
import s from './default.module.css';
import { Item } from './item';

interface IProps {
  onClose(): void;
}

export const Content: React.FC<IProps> = (props) => {
  const state = useApplicationState(CartApplicationState);
  const navigation = useDependency(NavigateServiceInterface);
  const cart = state.cart;
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  return (
    <section className={s.wrapper} aria-label="Содержимое корзины">
      <div className={s.header}>
        <div className={s.heading}>
          <div className={s['title-row']}>
            <Typography size="body-l" weight="semi-bold">
              <h2 className={s.title}>Корзина</h2>
            </Typography>
          </div>
          {cart ? (
            <Typography size="caption-l" weight="regular">
              <p className={s.shop}>{cart.shop.name}</p>
            </Typography>
          ) : null}
        </div>
        <Button.Icon
          ref={closeRef}
          type="button"
          style="ghost"
          leadIcon={<CloseLineIcon />}
          aria-label="Закрыть корзину"
          onClick={props.onClose}
        />
      </div>
      {state.failedToLoad ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.message} role="alert">
            Не удалось загрузить корзину. Обновите страницу и попробуйте снова.
          </p>
        </Typography>
      ) : !cart ? (
        <Typography size="caption-l" weight="regular">
          <p className={s.message} role="status">
            Для работы с корзиной нужна авторизация.
          </p>
        </Typography>
      ) : cart.items.length === 0 ? (
        <div className={s.empty}>
          <Typography size="caption-l" weight="medium">
            <p className={s['empty-title']}>В корзине пока пусто</p>
          </Typography>
          <Typography size="caption-l" weight="regular">
            <p className={s.message}>Добавьте товары из каталога — они появятся здесь.</p>
          </Typography>
          <LinkTypography>
            <Typography size="caption-l" weight="regular">
              <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
                {({ anchor }) => (
                  <a
                    {...anchor}
                    className={s.link}
                    onClick={(event) => {
                      props.onClose();
                      anchor.onClick(event);
                    }}
                  >
                    Перейти в каталог
                  </a>
                )}
              </NavLink>
            </Typography>
          </LinkTypography>
        </div>
      ) : (
        <div className={s.contents}>
          <Scrollbar className={s.scroll} floatingHorizontalScrollbar={false}>
            <ul ref={listRef} className={s.items} tabIndex={0} aria-label="Товары в корзине">
              {cart.items.map((item) => (
                <Item
                  key={item.recordUuid}
                  item={item}
                  currencyCode={cart.currencyCode}
                  onNavigate={props.onClose}
                  onRemoved={() => (listRef.current ?? closeRef.current)?.focus()}
                />
              ))}
            </ul>
          </Scrollbar>
          <div className={s.footer}>
            <div className={s.total}>
              <Typography size="body-s" weight="regular">
                <span>Итого за товары</span>
              </Typography>
              <Typography size="body-s" weight="semi-bold">
                <strong className={s.amount}>{formatMoney(cart.itemsTotal, cart.currencyCode)}</strong>
              </Typography>
            </div>
            <Button
              type="button"
              size="sm"
              tailIcon={<ArrowRightLineIcon />}
              onClick={() => {
                props.onClose();
                void navigation.to(CartRoute).catch(() => undefined);
              }}
            >
              Перейти в корзину
            </Button>
          </div>
        </div>
      )}
    </section>
  );
};
