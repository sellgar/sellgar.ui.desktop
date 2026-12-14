import React from 'react';

import { NavLink } from '@sellgar/app/next';
import { Breadcrumb, LinkTypography } from '@sellgar/kit';

import type { CategoryPathEntity } from '@library/domain';
import { CatalogRoute } from '@library/navigation';

import s from './default.module.css';

interface IProps {
  paths: CategoryPathEntity[];
  name: string;
}

export const Categories: React.FC<IProps> = (props) => {
  const catalogLink = (
    <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
      {({ anchor }) => (
        <LinkTypography>
          <a {...anchor}>Каталог</a>
        </LinkTypography>
      )}
    </NavLink>
  );

  return (
    <nav className={s.wrapper} aria-label="Хлебные крошки">
      {props.paths.length > 0 ? (
        props.paths.map((path) => (
          <Breadcrumb
            key={path.categoryUuid}
            wrap={true}
            items={[
              { label: catalogLink },
              ...path.items.map((item) => ({
                label: (
                  <NavLink navigation={(navigate) => navigate.to(CatalogRoute, { query: { categoryUuid: item.uuid } })}>
                    {({ anchor }) => (
                      <LinkTypography>
                        <a {...anchor}>{item.name}</a>
                      </LinkTypography>
                    )}
                  </NavLink>
                ),
              })),
              { label: props.name },
            ]}
          />
        ))
      ) : (
        <Breadcrumb wrap={true} items={[{ label: catalogLink }, { label: props.name }]} />
      )}
    </nav>
  );
};
