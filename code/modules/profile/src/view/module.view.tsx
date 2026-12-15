'use client';

import React from 'react';

import { Form } from './form';
import { Header } from './header';
import s from './default.module.css';

export const ModuleView: React.FC = () => (
  <section className={s.wrapper}>
    <Header />
    <Form />
  </section>
);
