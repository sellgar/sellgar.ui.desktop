import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { Caption, Field, Input, Label } from '@sellgar/kit';

import type { SignInInput } from '../../../classes/controller/sign-in/input/sign-in.input';

export const Password: React.FC = () => {
  const {
    register,
    formState: { errors, isSubmitting },
  } = ReactHookForm.useFormContext<SignInInput>();
  const error = errors.password?.message ?? errors.root?.server?.message;

  return (
    <Field>
      <Field.Label>
        <Label label="Пароль" />
      </Field.Label>
      <Field.Content>
        <Input
          {...register('password')}
          aria-label="Пароль"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'sign-in-password-error' : undefined}
          target={error ? 'destructive' : undefined}
          type="password"
          size="md"
          autoComplete="current-password"
          disabled={isSubmitting}
        />
      </Field.Content>
      {error && (
        <Field.Caption>
          <div id="sign-in-password-error" role="alert">
            <Caption size="m" state="destructive" caption={error} />
          </div>
        </Field.Caption>
      )}
    </Field>
  );
};
