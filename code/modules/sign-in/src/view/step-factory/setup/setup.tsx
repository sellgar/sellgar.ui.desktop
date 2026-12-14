import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import { useSubmit } from '@sellgar/app/next';
import { Button } from '@sellgar/kit';

import { AuthenticationControllerInterface } from '../../../classes/controller/authentication/authentication-controller.interface';
import s from './default.module.css';
import { Restart } from './restart';
import { SETUP_SCHEMA } from './schema/setup.schema';
import { Secret } from './secret';

export const Setup: React.FC = () => {
  const submit = useSubmit(AuthenticationControllerInterface);
  const form = useForm<{ password: string }>({ resolver: yupResolver(SETUP_SCHEMA), defaultValues: { password: '' } });
  const handleSubmit = form.handleSubmit(async (values) => {
    const result = await submit({ action: 'set_password', password: values.password });

    if (result) form.setError('root.server', result.error);
  });

  return (
    <FormProvider {...form}>
      <form className={s.wrapper} noValidate={true} onSubmit={handleSubmit}>
        <Secret />
        <Button type="submit" size="md" inProcess={form.formState.isSubmitting}>
          Создать аккаунт и войти
        </Button>
        <Restart />
      </form>
    </FormProvider>
  );
};
