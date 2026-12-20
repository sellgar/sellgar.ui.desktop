'use client';

import React from 'react';
import { useWatch } from 'react-hook-form';

import { Typography } from '@sellgar/kit';

import { DeliveryMethodCode } from '@library/domain';

import type { ConfirmationFormData } from '../form.types';
import { AddressField } from './address-field';
import { MethodField } from './method-field';
import { PickupPointField } from './pickup-point-field';

export const ReceivingOptions: React.FC = () => {
  const methodCode = useWatch<ConfirmationFormData, 'receivingMethod'>({ name: 'receivingMethod' });

  return (
    <>
      <Typography size="h6" weight="semi-bold">
        <h2>Получение заказа</h2>
      </Typography>
      <MethodField />
      {methodCode === DeliveryMethodCode.Pickup ? <PickupPointField /> : null}
      {methodCode === DeliveryMethodCode.Courier ? <AddressField /> : null}
    </>
  );
};
