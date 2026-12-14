import React from 'react';

import { Form } from '../../form';
import { Back } from './back';
import s from './default.module.css';

export const Password: React.FC = () => (
  <div className={s.wrapper}>
    <Form />
    <Back />
  </div>
);
