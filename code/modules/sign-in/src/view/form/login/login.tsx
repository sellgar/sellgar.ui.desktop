import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { Caption, Field, Input, Label } from '@sellgar/kit';

import type { SignInInput } from '../../../classes/controller/sign-in/input/sign-in.input';

export const Login: React.FC = () => {
  const {
    register,
    formState: { errors, isSubmitting },
  } = ReactHookForm.useFormContext<SignInInput>();
  const error = errors.login?.message;

  return (
    <Field>
      <Field.Label>
        <Label label="Телефон или email" />
      </Field.Label>
      <Field.Content>
        <Input
          {...register('login')}
          aria-label="Телефон или email"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'sign-in-login-error' : undefined}
          target={error ? 'destructive' : undefined}
          type="text"
          size="md"
          autoComplete="username"
          disabled={isSubmitting}
        />
      </Field.Content>
      {error && (
        <Field.Caption>
          <div id="sign-in-login-error" role="alert">
            <Caption size="m" state="destructive" caption={error} />
          </div>
        </Field.Caption>
      )}
    </Field>
  );
};
