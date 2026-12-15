'use client';

import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { Caption, Field, Input, Label } from '@sellgar/kit';

import type { ConfirmationFormData } from '../form.types';

export const EmailField: React.FC = () => {
  const {
    register,
    formState: { errors, isSubmitting },
  } = ReactHookForm.useFormContext<ConfirmationFormData>();
  const error = errors.email?.message;

  return (
    <Field>
      <Field.Label>
        <Label label="Email" />
      </Field.Label>
      <Field.Content>
        <Input
          {...register('email')}
          id="checkout-email"
          type="email"
          autoComplete="email"
          placeholder="name@example.ru"
          aria-label="Email"
          aria-required={true}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'checkout-email-hint checkout-email-error' : 'checkout-email-hint'}
          target={error ? 'destructive' : undefined}
          disabled={isSubmitting}
        />
      </Field.Content>
      <Field.Caption>
        <div id="checkout-email-hint">
          <Caption caption="Для ссылки на заказ и электронного чека." />
        </div>
        {error ? (
          <div id="checkout-email-error" role="alert">
            <Caption state="destructive" caption={error} />
          </div>
        ) : null}
      </Field.Caption>
    </Field>
  );
};
