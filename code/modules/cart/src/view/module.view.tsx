'use client';

import React from 'react';

import { reactive } from '@sellgar/app/next';

import { useCart } from '@widget/cart';

import { Content } from './content';

export const ModuleView: React.FC = reactive(() => {
  const { cart } = useCart();

  return cart ? <Content key={cart.uuid} cart={cart} /> : null;
});
