import React from 'react';

import { NavLink, useLoaderData } from '@sellgar/app/next';
import { Container, MenuItem, Typography } from '@sellgar/kit';
import { ArrowLeftSLineIcon } from '@sellgar/kit/icons';

import { CategoriesRoute } from '@library/navigation';

import { CategoryNavigationControllerInterface } from '../classes/controller/category-navigation/category-navigation-controller.interface';
import s from './default.module.css';

export const WidgetView: React.FC = () => {
  const data = useLoaderData(CategoryNavigationControllerInterface);
  const headingId = React.useId();

  if (!data.current) return null;

  return (
    <Container>
      <nav className={s.wrapper} aria-labelledby={headingId}>
        <Typography size="body-s" weight="semi-bold">
          <h2 className={s.title} id={headingId}>
            Категории
          </h2>
        </Typography>
        <div className={s.navigation}>
          <NavLink navigation={(navigate) => navigate.to(CategoriesRoute, { params: { path: data.parentPath } })}>
            {({ anchor, isPending }) => (
              <MenuItem.Anchor
                {...anchor}
                className={s.item}
                caption={data.parent?.name ?? 'Весь каталог'}
                leadIcon={<ArrowLeftSLineIcon />}
                isPending={isPending}
                aria-busy={isPending}
              />
            )}
          </NavLink>
          <ul className={s.items}>
            <li className={s.current} aria-current="page">
              <MenuItem.Anchor className={s.item} caption={data.current.name} isActive={true} tabIndex={-1} />
            </li>
            {data.siblings.map((category) => (
              <li key={category.uuid}>
                <NavLink
                  navigation={(navigate) =>
                    navigate.to(CategoriesRoute, { params: { path: [...data.parentPath, category.code] } })
                  }
                >
                  {({ anchor, isPending }) => (
                    <MenuItem.Anchor
                      {...anchor}
                      className={s.item}
                      caption={category.name}
                      isPending={isPending}
                      aria-busy={isPending}
                    />
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </Container>
  );
};
