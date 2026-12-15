import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { useModuleReady } from '@sellgar/app/next';
import { Button, Caption } from '@sellgar/kit';

import type { ProfileFormValues } from '../form.types';
import s from './default.module.css';

export const Actions: React.FC = () => {
  const ready = useModuleReady();
  const {
    formState: { errors, isSubmitting, isDirty },
  } = ReactHookForm.useFormContext<ProfileFormValues>();
  const error = errors.root?.server?.message;

  return (
    <footer className={s.wrapper}>
      {error ? (
        <div role="alert">
          <Caption state="destructive" caption={error} />
        </div>
      ) : null}
      <Button type="submit" size="md" disabled={!ready || !isDirty} inProcess={isSubmitting}>
        Сохранить изменения
      </Button>
    </footer>
  );
};
