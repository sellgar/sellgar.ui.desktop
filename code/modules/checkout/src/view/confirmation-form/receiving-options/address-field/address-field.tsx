'use client';

import React from 'react';
import { useFormContext } from 'react-hook-form';

import { Caption, Field, Input, Label } from '@sellgar/kit';

import type { ConfirmationFormData } from '../../form.types';

export const AddressField: React.FC = () => {
  const { register, formState } = useFormContext<ConfirmationFormData>();
  const error = formState.errors.deliveryAddress?.message;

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
          aria-required={true}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'checkout-delivery-address-error' : undefined}
          target={error ? 'destructive' : undefined}
          autoComplete="street-address"
          placeholder="Город, улица, дом, квартира"
          disabled={formState.isSubmitting}
        />
      </Field.Content>
      {error ? (
        <Field.Caption>
          <div id="checkout-delivery-address-error" role="alert">
            <Caption state="destructive" caption={error} />
          </div>
        </Field.Caption>
      ) : null}
    </Field>
  );
};
