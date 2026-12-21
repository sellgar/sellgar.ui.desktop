'use client';

import React from 'react';
import { useWatch } from 'react-hook-form';

import { Typography } from '@sellgar/kit';

import { DeliveryMethodCode } from '@library/domain';

import type { ConfirmationFormData } from '../form.types';
import { AddressField } from './address-field';
import s from './default.module.css';
import { MethodField } from './method-field';
import { PickupPointField } from './pickup-point-field';

export const ReceivingOptions: React.FC = () => {
  const methodCode = useWatch<ConfirmationFormData, 'receivingMethod'>({ name: 'receivingMethod' });
  const destinationAvailable = methodCode === DeliveryMethodCode.Pickup || methodCode === DeliveryMethodCode.Courier;

  return (
    <div className={s.wrapper}>
      <Typography size="h6" weight="semi-bold">
        <h2 id="checkout-receiving-title">Получение заказа</h2>
      </Typography>
      <MethodField />
      {destinationAvailable ? (
        <div className={s.destination}>
          {methodCode === DeliveryMethodCode.Pickup ? <PickupPointField /> : <AddressField />}
        </div>
      ) : null}
    </div>
  );
};
