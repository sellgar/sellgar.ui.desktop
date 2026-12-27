import React from 'react';

import { ProductCard } from '@library/design';
import type { StoreOfferEntity } from '@library/domain';
import { OfferRoute } from '@library/navigation';

import { formatPrice, getInitials, getPreviewImage, getPriceDetails } from '../../../formatter/offer.formatter.ts';

interface IProps {
  offer: StoreOfferEntity;
}

export const Variant: React.FC<IProps> = (props) => {
  const image = getPreviewImage(props.offer);

  return (
    <ProductCard
      size="compact"
      navigation={(navigate) => navigate.to(OfferRoute, { params: { uuid: props.offer.uuid } })}
      name={props.offer.product.name}
      variantName={props.offer.variant.name}
      imageUrl={image?.imageUrl}
      imagePlaceholder={getInitials(props.offer.product.name)}
      price={formatPrice(props.offer)}
      priceDetails={getPriceDetails(props.offer)}
    />
  );
};
