'use client';

import React from 'react';

import { useController, useLoaderData, useQuery, useRevalidate } from '@sellgar/app/next';
import { Button, Typography } from '@sellgar/kit';

import { HomeComponent } from '@page/home';
import { CartAction } from '@widget/cart';

import { CatalogControllerInterface } from '../classes/controller/catalog/catalog-controller.interface';

export const ModuleView: React.FC = () => {
  const controller = useController(CatalogControllerInterface);
  const data = useLoaderData(CatalogControllerInterface);
  const query = useQuery();
  const revalidate = useRevalidate(CatalogControllerInterface);

  return (
    <HomeComponent
      products={data}
      renderAction={(offer) => (
        <CartAction name={`${offer.product.name} · ${offer.variant.name}`} records={offer.records} />
      )}
      brandFiltered={query.brandCode !== undefined}
      categoryFiltered={query.categoryUuid !== undefined}
    >
      {revalidate.error ? (
        <Typography size="body-s" weight="regular">
          <p role="alert">Не удалось загрузить товары. Попробуйте ещё раз.</p>
        </Typography>
      ) : null}
      {controller.hasMore ? (
        <Button
          size="md"
          style="secondary"
          target="default"
          disabled={revalidate.inProcess}
          onClick={() => void revalidate().catch(() => undefined)}
        >
          {revalidate.inProcess ? 'Загружаем…' : 'Показать ещё'}
        </Button>
      ) : null}
    </HomeComponent>
  );
};
