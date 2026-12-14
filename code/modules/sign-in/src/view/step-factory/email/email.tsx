import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { useModuleReady, useSubmit } from '@sellgar/app/next';
import { Button } from '@sellgar/kit';

import { AuthenticationControllerInterface } from '../../../classes/controller/authentication/authentication-controller.interface';
import { Address } from './address';
import s from './default.module.css';
import { EMAIL_SCHEMA } from './schema/email.schema';

export const Email: React.FC = () => {
  const ready = useModuleReady();
  const submit = useSubmit(AuthenticationControllerInterface);
  const form = useForm<{ login: string }>({ resolver: yupResolver(EMAIL_SCHEMA), defaultValues: { login: '' } });
  const handleSubmit = form.handleSubmit(async (values) => {
    const result = await submit({ action: 'request_code', login: values.login });

    if (result) form.setError('root.server', result.error);
  });

  return (
    <FormProvider {...form}>
      <form className={s.wrapper} noValidate={true} onSubmit={handleSubmit}>
        <Address />
        <Button type="submit" size="md" disabled={!ready} inProcess={form.formState.isSubmitting}>
          Получить код
        </Button>
      </form>
    </FormProvider>
  );
};
