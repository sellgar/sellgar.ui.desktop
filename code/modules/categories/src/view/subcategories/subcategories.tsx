import React from 'react';

import { NavLink, useLoaderData } from '@sellgar/app/next';
import { ButtonLink, Divider } from '@sellgar/kit';
import { ArrowRightSLineIcon } from '@sellgar/kit/icons';

import { CategoriesRoute } from '@library/navigation';

import { CategoryControllerInterface } from '../../classes/controller/category/category-controller.interface';
import { CategoryCard } from '../category-card';
import s from './default.module.css';

export const Subcategories: React.FC = () => {
  const data = useLoaderData(CategoryControllerInterface);
  const path = data.breadcrumbs.map((category) => category.code);
  const overview = path.length === 0;

  return (
    <nav className={s.wrapper} aria-label={overview ? 'Категории каталога' : 'Подкатегории'}>
      {data.nodes.map((node) => (
        <CategoryCard
          key={node.uuid}
          navigation={(navigate) => navigate.to(CategoriesRoute, { params: { path: [...path, node.code] } })}
          name={node.name}
          imageUrl={node.images[0]?.imageUrl}
        >
          {node.children.length > 0 ? (
            <div className={s.details}>
              <Divider />
              <ul className={s.children}>
                {node.children.map((child) => (
                  <li key={child.uuid}>
                    <NavLink
                      navigation={(navigate) =>
                        navigate.to(CategoriesRoute, { params: { path: [...path, node.code, child.code] } })
                      }
                    >
                      {({ anchor }) => (
                        <ButtonLink.Anchor {...anchor} size="sm" target="info" tailIcon={<ArrowRightSLineIcon />}>
                          {child.name}
                        </ButtonLink.Anchor>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </CategoryCard>
      ))}
    </nav>
  );
};
