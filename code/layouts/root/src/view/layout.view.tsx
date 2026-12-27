'use client';

import React from 'react';

import { type LayoutViewProps, NavLink, WidgetHost } from '@sellgar/app/next';
import { Scrollbar, Typography } from '@sellgar/kit';

import { CatalogRoute, CategoriesRoute } from '@library/navigation';
import { CartProvider, CartWidget } from '@widget/cart';
import { UserWidget } from '@widget/user';

import s from './default.module.css';

export const LayoutView: React.FC<LayoutViewProps> = (props) => {
  return (
    <Scrollbar className={s.scroll} floatingHorizontalScrollbar={false}>
      <main className={s.wrapper}>
        <header className={s.header}>
          <Typography size="h6" weight="semi-bold">
            <span className={s.logo}>Sellgar</span>
          </Typography>
          <nav className={s.nav}>
            <Typography size="caption-l" weight="regular">
              <NavLink navigation={(navigate) => navigate.to(CategoriesRoute, { params: { path: [] } })}>
                {({ anchor }) => (
                  <a {...anchor} className={s.link}>
                    Весь каталог
                  </a>
                )}
              </NavLink>
              <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
                {({ anchor }) => (
                  <a {...anchor} className={s.link}>
                    Новинки
                  </a>
                )}
              </NavLink>
              <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
                {({ anchor }) => (
                  <a {...anchor} className={s.link}>
                    Контакты
                  </a>
                )}
              </NavLink>
            </Typography>
          </nav>
          <div className={s.actions}>
            <WidgetHost token={CartWidget} />
            <WidgetHost token={UserWidget} />
          </div>
        </header>
        <section className={s.content}>
          <CartProvider>{props.children}</CartProvider>
        </section>
        <footer className={s.footer}>
          <Typography size="caption-l" weight="regular">
            <span>Sellgar marketplace</span>
          </Typography>
        </footer>
      </main>
    </Scrollbar>
  );
};
