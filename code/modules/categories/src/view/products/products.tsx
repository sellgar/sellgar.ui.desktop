import React from 'react';

import { useController, useLoaderData, useQuery, useRevalidate } from '@sellgar/app/next';
import { Button, Typography } from '@sellgar/kit';

import { HomeComponent } from '@page/home';
import { CartAction } from '@widget/cart';

import { CategoryControllerInterface } from '../../classes/controller/category/category-controller.interface';

export const Products: React.FC = () => {
  const controller = useController(CategoryControllerInterface);
  const data = useLoaderData(CategoryControllerInterface);
  const query = useQuery();
  const revalidate = useRevalidate(CategoryControllerInterface);

  return (
    <HomeComponent
      products={data.offers}
      embedded={true}
      categoryFiltered={data.breadcrumbs.length > 0}
      brandFiltered={query.brandCode !== undefined}
      renderAction={(offer) => (
        <CartAction name={`${offer.product.name} · ${offer.variant.name}`} records={offer.records} />
      )}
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
