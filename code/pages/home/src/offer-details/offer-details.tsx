'use client';

import React from 'react';

import { Card, Scrollbar, Typography } from '@sellgar/kit';
import { BankCardLineIcon, TruckLineIcon } from '@sellgar/kit/icons';

import type { CategoryPathEntity, StoreOfferEntity } from '@library/domain';
import { CatalogRoute } from '@library/navigation';

import { Brand } from './brand';
import { Categories } from './categories';
import s from './default.module.css';
import { Details } from './details';
import { Gallery } from './gallery';
import { Variants } from './variants';

interface IProps {
  offer?: StoreOfferEntity | null;
  siblingOffers: StoreOfferEntity[];
  categories: CategoryPathEntity[];
  purchase: React.ReactNode;
}

export const OfferDetailsComponent: React.FC<IProps> = (props) => {
  if (!props.offer) {
    return (
      <div className={s.page}>
        <Categories paths={[]} name="Предложение недоступно" />
        <Card>
          <div className={s.status}>
            <Typography size="h6" weight="semi-bold">
              <h1>Предложение не найдено</h1>
            </Typography>
            <Typography size="body-s" weight="regular">
              <p>На витрине нет такого активного предложения</p>
            </Typography>
          </div>
        </Card>
      </div>
    );
  }

  const offer = props.offer;

  return (
    <div className={s.page}>
      <header className={s.heading}>
        <Categories paths={props.categories} name={offer.product.name} />
        <Typography size="h5" weight="semi-bold">
          <h1 className={s.title}>{offer.product.name}</h1>
        </Typography>
      </header>
      <div className={s.layout}>
        <div className={s.overview}>
          <Card>
            <Gallery key={offer.uuid} images={offer.variant.images} name={offer.product.name} />
          </Card>
        </div>
        <aside className={s.sidebar} aria-label="Покупка товара">
          <Scrollbar className={s.purchase}>
            <Card>
              <div className={s.info}>
                <div className={s.summary}>
                  <div className={s.selection}>
                    <Typography size="body-s" weight="semi-bold">
                      <p className={s.title}>{offer.variant.name}</p>
                    </Typography>
                  </div>
                  {offer.brand ? (
                    <Brand
                      name={offer.brand.name}
                      imageUrl={offer.brand.images[0]?.imageUrl}
                      navigation={(navigate) => navigate.to(CatalogRoute, { query: { brandCode: offer.brand!.code } })}
                    />
                  ) : null}
                </div>
                {props.purchase}
                <section className={s.conditions} aria-label="Доставка и оплата">
                  <div className={s.condition}>
                    <span className={s.icon} aria-hidden={true}>
                      <TruckLineIcon />
                    </span>
                    <Typography size="caption-l" weight="regular">
                      <p className={s.paragraph}>Срок и стоимость доставки — при оформлении</p>
                    </Typography>
                  </div>
                  <div className={s.condition}>
                    <span className={s.icon} aria-hidden={true}>
                      <BankCardLineIcon />
                    </span>
                    <Typography size="caption-l" weight="regular">
                      <p className={s.paragraph}>Выбор способа оплаты — при оформлении</p>
                    </Typography>
                  </div>
                </section>
              </div>
            </Card>
          </Scrollbar>
        </aside>
        <div className={s.details}>
          <Details product={offer.product} variant={offer.variant} />
          {props.siblingOffers.length > 0 ? (
            <Card>
              <Variants offers={props.siblingOffers} />
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
};
