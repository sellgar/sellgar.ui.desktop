'use client';

import React from 'react';

import { useApplicationState, useLoaderData, useModuleReady, useSubmit } from '@sellgar/app/next';

import { OfferPurchase } from '@page/home';
import { CartApplicationState, CartQuantityControllerInterface } from '@widget/cart';

import { OfferDetailsControllerInterface } from '../../classes/controller/offer-details/offer-details-controller.interface';

export const Purchase: React.FC = () => {
  const { offer } = useLoaderData(OfferDetailsControllerInterface);
  const state = useApplicationState(CartApplicationState);
  const ready = useModuleReady();
  const submit = useSubmit(CartQuantityControllerInterface);

  return (
    <OfferPurchase
      records={offer?.records ?? []}
      items={state.cart?.items}
      busy={submit.inProcess}
      disabled={!ready}
      pendingAction={state.pendingAction}
      activeRecordUuid={state.activeRecordUuid}
      onChange={(recordUuid, quantity) => {
        if (ready && !submit.inProcess) void submit({ recordUuid, quantity });
      }}
      failedToLoad={state.failedToLoad}
    />
  );
};
