'use client';

import React from 'react';
import { useController, useFormContext } from 'react-hook-form';

import { useLoaderData } from '@sellgar/app/next';
import { Field, Label, NewSelect, Option } from '@sellgar/kit';

import { DeliveryMethodCode } from '@library/domain';

import { CheckoutControllerInterface } from '../../../../classes/controller/checkout/checkout-controller.interface';
import type { ConfirmationFormData } from '../../form.types';

export const MethodField: React.FC = () => {
  const { methods, pickupPoints } = useLoaderData(CheckoutControllerInterface);
  const { control, formState } = useFormContext<ConfirmationFormData>();
  const { field } = useController({ name: 'receivingMethod', control });

  return (
    <Field>
      <Field.Label>
        <Label label="Способ получения" />
      </Field.Label>
      <Field.Content>
        <NewSelect
          id="checkout-receiving-method"
          aria-label="Способ получения"
          options={methods}
          value={field.value || undefined}
          onChange={(value) => field.onChange(value ?? '')}
          onBlur={field.onBlur}
          resolveKey={(method) => method.methodCode}
          resolveValue={(method) => method.name}
          isOptionDisabled={(method) => method.methodCode === DeliveryMethodCode.Pickup && pickupPoints.length === 0}
          renderOption={(method, meta) => (
            <Option
              label={method.name}
              active={meta.isSelected}
              disabled={meta.isDisabled}
              caption={
                method.methodCode === DeliveryMethodCode.Pickup && pickupPoints.length === 0
                  ? 'Нет доступных пунктов выдачи'
                  : undefined
              }
            />
          )}
          placeholder={methods.length ? 'Выберите способ' : 'Нет доступных способов'}
          disabled={formState.isSubmitting || methods.length === 0}
        />
      </Field.Content>
    </Field>
  );
};
