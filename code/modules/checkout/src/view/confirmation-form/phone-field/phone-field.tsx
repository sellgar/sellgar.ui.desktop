'use client';

import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { Caption, Field, InputPhone2, Label } from '@sellgar/kit';

import type { ConfirmationFormData } from '../form.types';

export const PhoneField: React.FC = () => {
  const { control, formState } = ReactHookForm.useFormContext<ConfirmationFormData>();
  const { field, fieldState } = ReactHookForm.useController({ name: 'phone', control });
  const error = fieldState.error?.message;

  return (
    <Field>
      <Field.Label>
        <Label label="Телефон" />
      </Field.Label>
      <Field.Content>
        <InputPhone2
          id="checkout-phone"
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          aria-label="Телефон"
          aria-required={true}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'checkout-phone-hint checkout-phone-error' : 'checkout-phone-hint'}
          target={error ? 'destructive' : undefined}
          disabled={formState.isSubmitting}
        />
      </Field.Content>
      <Field.Caption>
        <div id="checkout-phone-hint">
          <Caption caption="Для связи с менеджером и подтверждения заказа. Укажите номер с кодом страны." />
        </div>
        {error ? (
          <div id="checkout-phone-error" role="alert">
            <Caption state="destructive" caption={error} />
          </div>
        ) : null}
      </Field.Caption>
    </Field>
  );
};
