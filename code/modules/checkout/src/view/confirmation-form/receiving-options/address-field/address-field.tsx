'use client';

import React from 'react';
import { useFormContext } from 'react-hook-form';

import { Field, Input, Label } from '@sellgar/kit';

import type { ConfirmationFormData } from '../../form.types';

export const AddressField: React.FC = () => {
  const { register, formState } = useFormContext<ConfirmationFormData>();

  return (
    <Field>
      <Field.Label>
        <Label label="Адрес доставки" />
      </Field.Label>
      <Field.Content>
        <Input
          {...register('deliveryAddress')}
          id="checkout-delivery-address"
          aria-label="Адрес доставки"
          autoComplete="street-address"
          placeholder="Город, улица, дом, квартира"
          disabled={formState.isSubmitting}
        />
      </Field.Content>
    </Field>
  );
};
