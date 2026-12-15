'use client';

import React from 'react';

import { useLoaderData } from '@sellgar/app/next';

import { CartControllerInterface } from '../classes/controller/cart/cart-controller.interface';
import { Content } from './content';

export const ModuleView: React.FC = () => {
  const cart = useLoaderData(CartControllerInterface);

  return <Content key={cart.uuid} cart={cart} />;
};
