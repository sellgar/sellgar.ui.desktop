import React from 'react';
import * as ReactHookForm from 'react-hook-form';

import { Radio, Typography } from '@sellgar/kit';

import type { ProfileFormValues } from '../form.types';
import s from './default.module.css';

export const Sex: React.FC = () => {
  const {
    register,
    formState: { isSubmitting },
  } = ReactHookForm.useFormContext<ProfileFormValues>();

  return (
    <fieldset className={s.wrapper} disabled={isSubmitting}>
      <Typography size="caption-l" weight="medium">
        <legend className={s.label}>Пол</legend>
      </Typography>
      <div className={s.options}>
        <Radio {...register('sex')} value="" label="Не указан" size="sm" />
        <Radio {...register('sex')} value="FEMALE" label="Женский" size="sm" />
        <Radio {...register('sex')} value="MALE" label="Мужской" size="sm" />
      </div>
    </fieldset>
  );
};
