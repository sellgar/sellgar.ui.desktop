import React from 'react';
import { useFormContext } from 'react-hook-form';

import { Caption, Field, Input, Label } from '@sellgar/kit';

export const Secret: React.FC = () => {
  const {
    register,
    formState: { errors, isSubmitting },
  } = useFormContext<{ password: string }>();
  const error = errors.password?.message ?? errors.root?.server?.message;

  return (
    <Field>
      <Field.Label>
        <Label label="Пароль" />
      </Field.Label>
      <Field.Content>
        <Input
          {...register('password')}
          type="password"
          size="md"
          autoComplete="new-password"
          autoFocus={true}
          aria-label="Пароль"
          aria-invalid={Boolean(error)}
          disabled={isSubmitting}
          target={error ? 'destructive' : undefined}
        />
      </Field.Content>
      <Field.Caption>
        <div role={error ? 'alert' : undefined}>
          <Caption
            size="m"
            state={error ? 'destructive' : undefined}
            caption={error ?? 'Не менее 8 символов. Пароль позволит войти без кода.'}
          />
        </div>
      </Field.Caption>
    </Field>
  );
};
