import React from 'react';
import { useFormContext } from 'react-hook-form';

import { Caption, Field, Input, Label } from '@sellgar/kit';

export const Address: React.FC = () => {
  const {
    register,
    formState: { errors, isSubmitting },
  } = useFormContext<{ login: string }>();
  const error = errors.login?.message ?? errors.root?.server?.message;

  return (
    <Field>
      <Field.Label>
        <Label label="Email" />
      </Field.Label>
      <Field.Content>
        <Input
          {...register('login')}
          type="email"
          size="md"
          autoComplete="email"
          autoFocus={true}
          aria-label="Email"
          aria-invalid={Boolean(error)}
          disabled={isSubmitting}
          target={error ? 'destructive' : undefined}
        />
      </Field.Content>
      {Boolean(error) && (
        <Field.Caption>
          <div role="alert">
            <Caption size="m" state="destructive" caption={error} />
          </div>
        </Field.Caption>
      )}
    </Field>
  );
};
