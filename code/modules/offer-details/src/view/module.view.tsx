'use client';

import React from 'react';

import { useLoaderData } from '@sellgar/app/next';

import { OfferDetailsComponent } from '@page/home';
import { CartPurchase } from '@widget/cart';

import { OfferDetailsControllerInterface } from '../classes/controller/offer-details/offer-details-controller.interface';

export const ModuleView: React.FC = () => {
  const data = useLoaderData(OfferDetailsControllerInterface);

  return (
    <OfferDetailsComponent {...data} purchase={data.offer ? <CartPurchase records={data.offer.records} /> : null} />
  );
};
