'use client';

import React from 'react';
import * as ReactHookForm from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { useLoaderData, useSubmit } from '@sellgar/app/next';

import { ProfileControllerInterface } from '../../classes/controller/profile/profile-controller.interface';
import { Actions } from './actions';
import { Birthday } from './birthday';
import { NameField } from './name-field';
import { Sex } from './sex';
import { PROFILE_SCHEMA } from './schema/profile.schema';
import type { ProfileFormValues } from './form.types';
import s from './default.module.css';

export const Form: React.FC = () => {
  const person = useLoaderData(ProfileControllerInterface);
  const submit = useSubmit(ProfileControllerInterface);
  const form = ReactHookForm.useForm<ProfileFormValues>({
    resolver: yupResolver(PROFILE_SCHEMA),
    defaultValues: {
      name: person?.name ?? '',
      surname: person?.surname ?? '',
      patronymic: person?.patronymic ?? '',
      birthday: person?.birthday?.slice(0, 10) ?? '',
      sex: person?.sex ?? '',
    },
  });
  const handleSubmit = form.handleSubmit(async (values) => {
    form.clearErrors('root.server');
    const result = await submit({
      name: values.name || null,
      surname: values.surname || null,
      patronymic: values.patronymic || null,
      birthday: values.birthday || null,
      sex: values.sex || null,
    });
    if (result === true) form.reset(values);
    else if (result) form.setError('root.server', result.error);
  });

  return (
    <ReactHookForm.FormProvider {...form}>
      <form className={s.wrapper} noValidate={true} onSubmit={handleSubmit}>
        <div className={s.fields}>
          <NameField name="surname" label="Фамилия" autoComplete="family-name" />
          <NameField name="name" label="Имя" autoComplete="given-name" />
          <NameField name="patronymic" label="Отчество" autoComplete="additional-name" />
          <Birthday />
          <Sex />
        </div>
        <Actions />
      </form>
    </ReactHookForm.FormProvider>
  );
};
