import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { useSubmit } from '@sellgar/app/next';
import { Button } from '@sellgar/kit';

import { ConfirmationControllerInterface } from '../../classes/controller/confirmation/confirmation-controller.interface';
import { Code } from './code';
import s from './default.module.css';
import { Resend } from './resend';
import { CONFIRMATION_SCHEMA } from './schema/confirmation.schema';

export const Form: React.FC = () => {
  const submit = useSubmit(ConfirmationControllerInterface);
  const form = useForm<{ code: string }>({ resolver: yupResolver(CONFIRMATION_SCHEMA), defaultValues: { code: '' } });
  const handleSubmit = form.handleSubmit(async (values) => {
    const result = await submit({ action: 'verify', code: values.code });

    if (result) form.setError('root.server', result.error);
  });

  return (
    <FormProvider {...form}>
      <form className={s.wrapper} noValidate={true} onSubmit={handleSubmit}>
        <Code />
        <Button type="submit" size="md" disabled={submit.inProcess} inProcess={form.formState.isSubmitting}>
          Подтвердить
        </Button>
        <Resend />
      </form>
    </FormProvider>
  );
};
