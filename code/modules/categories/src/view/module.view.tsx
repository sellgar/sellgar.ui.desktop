'use client';

import React from 'react';

import { useLoaderData } from '@sellgar/app/next';

import { CategoryControllerInterface } from '../classes/controller/category/category-controller.interface';
import { Catalog } from './catalog';
import s from './default.module.css';
import { Heading } from './heading';
import { NotFound } from './not-found';
import { Subcategories } from './subcategories';

export const ModuleView: React.FC = () => {
  const data = useLoaderData(CategoryControllerInterface);

  return (
    <div className={s.wrapper}>
      {data.found ? (
        <div className={s.content}>
          <Heading />
          {data.nodes.length > 0 ? <Subcategories /> : null}
          {data.isLeaf ? <Catalog /> : null}
        </div>
      ) : (
        <NotFound />
      )}
    </div>
  );
};
