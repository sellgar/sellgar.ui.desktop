import React from 'react';

import { Products } from '../products';
import { Aside } from './aside';
import s from './default.module.css';

export const Catalog: React.FC = () => (
  <div className={s.wrapper}>
    <Aside />
    <div className={s.products}>
      <Products />
    </div>
  </div>
);
