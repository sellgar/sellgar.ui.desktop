'use client';

import React from 'react';

import { NavLink, WidgetHost } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import { ProductCard } from '@library/design';
import type { StoreOfferEntity } from '@library/domain';
import { CatalogRoute, OfferRoute } from '@library/navigation';
import { ThumbsWidget } from '@widget/thumbs';

import { formatPrice, getInitials, getPreviewImage, getPriceDetails } from '../formatter/offer.formatter.ts';
import s from './default.module.css';

interface IProps {
  products: StoreOfferEntity[];
  embedded?: boolean;
  renderAction?: (offer: StoreOfferEntity) => React.ReactNode;
  brandFiltered?: boolean;
  categoryFiltered?: boolean;
}

export const HomeComponent: React.FC<React.PropsWithChildren<IProps>> = (props) => {
  const filtered = props.brandFiltered || props.categoryFiltered;
  const filterDescription = props.categoryFiltered
    ? props.brandFiltered
      ? 'Товары выбранной категории и бренда.'
      : 'Товары выбранной категории.'
    : 'Товары выбранного бренда.';

  return (
    <div className={s.wrapper} data-embedded={props.embedded}>
      {props.embedded ? null : (
        <section className={s.summary}>
          <div>
            <Typography size="h4" weight="semi-bold">
              <h1>Каталог товаров</h1>
            </Typography>
            <Typography size="body-s" weight="regular">
              <p>
                {filtered ? (
                  <>
                    {filterDescription}{' '}
                    <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
                      {({ anchor }) => (
                        <a {...anchor} className={s.link}>
                          Все товары
                        </a>
                      )}
                    </NavLink>
                  </>
                ) : (
                  'Доступные позиции магазина'
                )}
              </p>
            </Typography>
          </div>
        </section>
      )}
      {props.products.length === 0 ? (
        <section className={s.status}>
          <Typography size="h6" weight="semi-bold">
            <h2>{filtered ? 'Товары не найдены' : 'Товаров пока нет'}</h2>
          </Typography>
          <Typography size="body-s" weight="regular">
            <p>{filtered ? 'По выбранным условиям пока нет доступных товаров' : 'На витрине нет активных позиций'}</p>
          </Typography>
        </section>
      ) : (
        <section className={s.grid}>
          {props.products.map((offer) => {
            const image = getPreviewImage(offer);

            return (
              <ProductCard
                key={offer.uuid}
                navigation={(navigate) => navigate.to(OfferRoute, { params: { uuid: offer.uuid } })}
                name={offer.product.name}
                variantName={offer.variant.name}
                brandName={offer.brand?.name}
                imageUrl={image?.imageUrl}
                imagePlaceholder={getInitials(offer.product.name)}
                preview={
                  <WidgetHost
                    token={ThumbsWidget}
                    runtimeKey={offer.uuid}
                    props={{
                      images: offer.variant.images.map((image) => image.imageUrl),
                      alt: offer.product.name,
                      loading: 'lazy',
                      fit: 'contain',
                      sizes: '192px',
                    }}
                  />
                }
                price={formatPrice(offer)}
                priceDetails={getPriceDetails(offer)}
                action={props.renderAction?.(offer)}
              />
            );
          })}
        </section>
      )}
      {props.children}
    </div>
  );
};
