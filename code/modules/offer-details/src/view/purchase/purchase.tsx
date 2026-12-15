'use client';

import React from 'react';

import { reactive, useLoaderData, useModuleReady, useSubmit } from '@sellgar/app/next';

import { OfferPurchase } from '@page/home';

import { OfferCartControllerInterface } from '../../classes/controller/cart/offer-cart-controller.interface';
import { OfferDetailsControllerInterface } from '../../classes/controller/offer-details/offer-details-controller.interface';

export const Purchase: React.FC = reactive(() => {
  const { offer } = useLoaderData(OfferDetailsControllerInterface);
  const cart = useLoaderData(OfferCartControllerInterface);
  const ready = useModuleReady();
  const submit = useSubmit(OfferCartControllerInterface);
  const [active, setActive] = React.useState<{ recordUuid: string; direction: 'increase' | 'decrease' } | null>(null);

  return (
    <OfferPurchase
      records={offer?.records ?? []}
      items={cart?.items}
      busy={submit.inProcess}
      disabled={!ready}
      pendingAction={active?.direction ?? null}
      activeRecordUuid={active?.recordUuid ?? null}
      onChange={(recordUuid, quantity) => {
        if (!ready || submit.inProcess) return;

        const current = cart?.items.find((item) => item.recordUuid === recordUuid)?.quantity ?? 0;

        setActive({ recordUuid, direction: quantity < current ? 'decrease' : 'increase' });
        void submit({ cart, recordUuid, quantity }).catch(() => undefined);
      }}
      failedToLoad={false}
    />
  );
});
