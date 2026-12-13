'use client';

import React from 'react';

import { Typography } from '@sellgar/kit';

import s from './default.module.scss';
import { Form } from './form';

export const ModuleView: React.FC = () => (
  <section className={s.wrapper} aria-labelledby="sign-in-title">
    <Typography size="h4" weight="semi-bold">
      <h1 id="sign-in-title">Вход в аккаунт</h1>
    </Typography>
    <Form />
  </section>
);
