'use client';

import React from 'react';

import { type LayoutViewProps, NavLink } from '@sellgar/app/next';
import { Scrollbar, Typography } from '@sellgar/kit';

import { CartControl } from '@widget/cart/control';

import { CatalogRoute } from '@library/navigation';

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
              <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
                {({ anchor }) => (
                  <a {...anchor} className={s.link}>
                    Каталог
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
          <div className={s.cart}>
            <CartControl />
          </div>
        </header>
        <section className={s.content}>{props.children}</section>
        <footer className={s.footer}>
          <Typography size="caption-l" weight="regular">
            <span>Sellgar marketplace</span>
          </Typography>
        </footer>
      </main>
    </Scrollbar>
  );
};
