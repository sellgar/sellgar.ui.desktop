'use client';

import React from 'react';

import s from './default.module.scss';
import { Header } from './header';
import { StepFactory } from './step-factory';

export const ModuleView: React.FC = () => (
  <section className={s.wrapper} aria-labelledby="sign-in-title">
    <Header />
    <StepFactory />
  </section>
);
