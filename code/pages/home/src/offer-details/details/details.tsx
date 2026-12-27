import React from 'react';

import { Card, Divider } from '@sellgar/kit';

import type { StoreOfferEntity } from '@library/domain';

import s from './default.module.css';
import { Description } from './description';
import { Properties } from './properties';

interface IProps {
  product: StoreOfferEntity['product'];
  variant: StoreOfferEntity['variant'];
}

export const Details: React.FC<IProps> = (props) => {
  const hasDescription = Boolean(props.product.description?.trim() || props.variant.description?.trim());
  const hasProperties = props.product.properties.length > 0 || props.variant.properties.length > 0;

  if (!hasDescription && !hasProperties) {
    return null;
  }

  return (
    <Card>
      <section className={s.wrapper} aria-label="Информация о товаре">
        {hasDescription ? (
          <section className={s.description} aria-label="Описание товара">
            <Description product={props.product.description} variant={props.variant.description} />
          </section>
        ) : null}
        {hasDescription && hasProperties ? <Divider type="label-center" label="Характеристики" /> : null}
        {hasProperties ? (
          <section className={s.section} aria-label="Характеристики товара">
            <Properties productFields={props.product.properties} variantFields={props.variant.properties} />
          </section>
        ) : null}
      </section>
    </Card>
  );
};
