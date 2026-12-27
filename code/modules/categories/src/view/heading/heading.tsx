import React from 'react';

import { NavLink, useLoaderData } from '@sellgar/app/next';
import { Breadcrumb, LinkTypography, Typography } from '@sellgar/kit';

import { CatalogRoute, CategoriesRoute } from '@library/navigation';

import { CategoryControllerInterface } from '../../classes/controller/category/category-controller.interface';
import s from './default.module.css';

export const Heading: React.FC = () => {
  const data = useLoaderData(CategoryControllerInterface);
  const selected = data.breadcrumbs.at(-1);
  const home = (
    <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
      {({ anchor }) => (
        <LinkTypography>
          <a {...anchor}>Главная</a>
        </LinkTypography>
      )}
    </NavLink>
  );
  const catalog = (
    <NavLink navigation={(navigate) => navigate.to(CategoriesRoute, { params: { path: [] } })}>
      {({ anchor }) => (
        <LinkTypography>
          <a {...anchor}>Весь каталог</a>
        </LinkTypography>
      )}
    </NavLink>
  );
  const trail = data.breadcrumbs.map((category, index) => ({
    label:
      index === data.breadcrumbs.length - 1 ? (
        category.name
      ) : (
        <NavLink
          navigation={(navigate) =>
            navigate.to(CategoriesRoute, {
              params: { path: data.breadcrumbs.slice(0, index + 1).map((parent) => parent.code) },
            })
          }
        >
          {({ anchor }) => (
            <LinkTypography>
              <a {...anchor}>{category.name}</a>
            </LinkTypography>
          )}
        </NavLink>
      ),
  }));

  return (
    <header className={s.wrapper}>
      <nav aria-label="Хлебные крошки">
        <Breadcrumb wrap={true} items={[{ label: home }, { label: selected ? catalog : 'Весь каталог' }, ...trail]} />
      </nav>
      <Typography size="h4" weight="semi-bold">
        <h1>{selected?.name ?? 'Весь каталог'}</h1>
      </Typography>
    </header>
  );
};
