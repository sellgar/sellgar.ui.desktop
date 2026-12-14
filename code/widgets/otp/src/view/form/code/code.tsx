import React from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { useSubmit } from '@sellgar/app/next';
import { Caption, Field, InputOtp2, Label } from '@sellgar/kit';

import { ConfirmationControllerInterface } from '../../../classes/controller/confirmation/confirmation-controller.interface';

export const Code: React.FC = () => {
  const submit = useSubmit(ConfirmationControllerInterface);
  const {
    control,
    formState: { errors, isSubmitting },
  } = useFormContext<{ code: string }>();
  const error = errors.code?.message ?? errors.root?.server?.message;

  return (
    <Field>
      <Field.Label>
        <Label label="Код подтверждения" />
      </Field.Label>
      <Field.Content>
        <Controller
          control={control}
          name="code"
          render={({ field }) => (
            <InputOtp2
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              length={6}
              autoFocus={true}
              disabled={isSubmitting || submit.inProcess}
              target={error ? 'destructive' : undefined}
            />
          )}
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
