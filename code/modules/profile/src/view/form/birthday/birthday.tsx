import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { Caption, Field, Input, Label } from '@sellgar/kit';

import type { ProfileFormValues } from '../form.types';

export const Birthday: React.FC = () => {
  const {
    register,
    formState: { errors, isSubmitting },
  } = ReactHookForm.useFormContext<ProfileFormValues>();
  const error = errors.birthday?.message;

  return (
    <Field>
      <Field.Label>
        <Label label="Дата рождения" />
      </Field.Label>
      <Field.Content>
        <Input
          {...register('birthday')}
          id="profile-birthday"
          type="date"
          autoComplete="bday"
          aria-label="Дата рождения"
          disabled={isSubmitting}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'profile-birthday-error' : undefined}
          target={error ? 'destructive' : undefined}
        />
      </Field.Content>
      {error ? (
        <Field.Caption>
          <div id="profile-birthday-error" role="alert">
            <Caption state="destructive" caption={error} />
          </div>
        </Field.Caption>
      ) : null}
    </Field>
  );
};
