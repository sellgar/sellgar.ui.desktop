import React from 'react';

import { Typography } from '@sellgar/kit';

import s from './default.module.css';

export const Header: React.FC = () => (
  <header className={s.wrapper}>
    <Typography size="h4" weight="semi-bold">
      <h1>Личные данные</h1>
    </Typography>
    <Typography size="body-s" weight="regular">
      <p className={s.description}>Все поля необязательны.</p>
    </Typography>
  </header>
);
