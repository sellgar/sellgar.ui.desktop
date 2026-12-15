import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { Caption, Field, Input, Label } from '@sellgar/kit';

import type { ProfileFormValues } from '../form.types';

interface IProps {
  name: 'name' | 'surname' | 'patronymic';
  label: string;
  autoComplete: string;
}

export const NameField: React.FC<IProps> = (props) => {
  const {
    register,
    formState: { errors, isSubmitting },
  } = ReactHookForm.useFormContext<ProfileFormValues>();
  const error = errors[props.name]?.message;
  const id = `profile-${props.name}`;

  return (
    <Field>
      <Field.Label>
        <Label label={props.label} />
      </Field.Label>
      <Field.Content>
        <Input
          {...register(props.name)}
          id={id}
          aria-label={props.label}
          autoComplete={props.autoComplete}
          maxLength={256}
          disabled={isSubmitting}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          target={error ? 'destructive' : undefined}
        />
      </Field.Content>
      {error ? (
        <Field.Caption>
          <div id={`${id}-error`} role="alert">
            <Caption state="destructive" caption={error} />
          </div>
        </Field.Caption>
      ) : null}
    </Field>
  );
};
