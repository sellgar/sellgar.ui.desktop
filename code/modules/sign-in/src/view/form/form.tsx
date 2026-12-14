import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { useLoaderData, useModuleReady, useSubmit } from '@sellgar/app/next';
import { Button } from '@sellgar/kit';

import { AuthenticationControllerInterface } from '../../classes/controller/authentication/authentication-controller.interface';
import type { SignInInput } from '../../classes/controller/sign-in/input/sign-in.input';
import { SignInControllerInterface } from '../../classes/controller/sign-in/sign-in-controller.interface';
import s from './default.module.scss';
import { Password } from './password';
import { SIGN_IN_SCHEMA } from './schema/sign-in.schema';

export const Form: React.FC = () => {
  const state = useLoaderData(AuthenticationControllerInterface);
  const ready = useModuleReady();
  const submit = useSubmit(SignInControllerInterface);
  const form = ReactHookForm.useForm<SignInInput>({
    resolver: yupResolver(SIGN_IN_SCHEMA),
    defaultValues: { login: state.login, password: '' },
  });
  const handleSubmit = form.handleSubmit(async (values) => {
    const result = await submit(values);

    if (result) form.setError('root.server', result.error);
  });

  return (
    <ReactHookForm.FormProvider {...form}>
      <form className={s.wrapper} noValidate={true} onSubmit={handleSubmit}>
        <Password />
        <Button type="submit" size="md" disabled={!ready} inProcess={form.formState.isSubmitting}>
          Войти
        </Button>
      </form>
    </ReactHookForm.FormProvider>
  );
};
