'use client';

import React from 'react';
import { useController, useFormContext } from 'react-hook-form';

import { useLoaderData } from '@sellgar/app/next';
import { Caption, Field, Label, NewSelect, Option, Typography } from '@sellgar/kit';

import { CheckoutControllerInterface } from '../../../../classes/controller/checkout/checkout-controller.interface';
import type { ConfirmationFormData } from '../../form.types';
import s from './default.module.css';

export const PickupPointField: React.FC = () => {
  const { pickupPoints } = useLoaderData(CheckoutControllerInterface);
  const { control, formState } = useFormContext<ConfirmationFormData>();
  const { field } = useController({ name: 'pickupPoint', control });
  const point = pickupPoints.find((entry) => entry.uuid === field.value);
  const error = formState.errors.pickupPoint?.message;
  const describedBy =
    [point ? 'checkout-pickup-point-address' : '', error ? 'checkout-pickup-point-error' : '']
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <Field>
      <Field.Label>
        <Label label="Пункт выдачи" />
      </Field.Label>
      <Field.Content>
        <NewSelect
          id="checkout-pickup-point"
          aria-label="Пункт выдачи"
          aria-describedby={describedBy}
          aria-required={true}
          aria-invalid={Boolean(error)}
          target={error ? 'destructive' : undefined}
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
      {error ? (
        <Field.Caption>
          <div id="checkout-pickup-point-error" role="alert">
            <Caption state="destructive" caption={error} />
          </div>
        </Field.Caption>
      ) : null}
      {point ? (
        <Field.Caption>
          <div className={s.destination} id="checkout-pickup-point-address">
            <Typography size="body-s" weight="regular">
              <p>{point.address}</p>
            </Typography>
            {point.instructions ? <Caption caption={point.instructions} /> : null}
          </div>
        </Field.Caption>
      ) : null}
    </Field>
  );
};
