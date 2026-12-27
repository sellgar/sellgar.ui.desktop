import React from 'react';

import { NavLink } from '@sellgar/app/next';
import { LinkTypography, Typography } from '@sellgar/kit';

import { CategoriesRoute } from '@library/navigation';

import s from './default.module.css';

export const NotFound: React.FC = () => (
  <section className={s.wrapper}>
    <Typography size="h4" weight="semi-bold">
      <h1>Категория не найдена</h1>
    </Typography>
    <Typography size="body-s" weight="regular">
      <p>Проверьте ссылку или выберите категорию в каталоге.</p>
    </Typography>
    <NavLink navigation={(navigate) => navigate.to(CategoriesRoute, { params: { path: [] } })}>
      {({ anchor }) => (
        <LinkTypography>
          <a {...anchor}>Весь каталог</a>
        </LinkTypography>
      )}
    </NavLink>
  </section>
);
