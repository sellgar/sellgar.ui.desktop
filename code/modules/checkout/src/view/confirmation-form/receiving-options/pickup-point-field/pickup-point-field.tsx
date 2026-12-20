'use client';

import React from 'react';
import { useController, useFormContext } from 'react-hook-form';

import { useLoaderData } from '@sellgar/app/next';
import { Caption, Field, Label, NewSelect, Option } from '@sellgar/kit';

import { CheckoutControllerInterface } from '../../../../classes/controller/checkout/checkout-controller.interface';
import type { ConfirmationFormData } from '../../form.types';

export const PickupPointField: React.FC = () => {
  const { pickupPoints } = useLoaderData(CheckoutControllerInterface);
  const { control, formState } = useFormContext<ConfirmationFormData>();
  const { field } = useController({ name: 'pickupPoint', control });
  const point = pickupPoints.find((entry) => entry.uuid === field.value);

  return (
    <Field>
      <Field.Label>
        <Label label="Пункт выдачи" />
      </Field.Label>
      <Field.Content>
        <NewSelect
          id="checkout-pickup-point"
          aria-label="Пункт выдачи"
          aria-describedby={point ? 'checkout-pickup-point-address' : undefined}
          options={pickupPoints}
          value={field.value || undefined}
          onChange={(value) => field.onChange(value ?? '')}
          onBlur={field.onBlur}
          resolveKey={(entry) => entry.uuid}
          resolveValue={(entry) => entry.name}
          renderOption={(entry, meta) => <Option label={entry.name} caption={entry.address} active={meta.isSelected} />}
          placeholder={pickupPoints.length ? 'Выберите пункт выдачи' : 'Нет доступных пунктов выдачи'}
          disabled={formState.isSubmitting || pickupPoints.length === 0}
        />
      </Field.Content>
      {point ? (
        <Field.Caption>
          <div id="checkout-pickup-point-address">
            <Caption caption={point.address} />
          </div>
          {point.instructions ? <Caption caption={point.instructions} /> : null}
        </Field.Caption>
      ) : null}
    </Field>
  );
};
