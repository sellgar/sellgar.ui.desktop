'use client';

import React from 'react';

import { WidgetHost } from '@sellgar/app/next';

import { CartWidget } from '../../cart.widget';
import { CartContentContext } from '../context/cart-content-context';

export const CartProvider: React.FC<React.PropsWithChildren> = (props) => (
  <CartContentContext value={props.children}>
    <WidgetHost token={CartWidget} />
  </CartContentContext>
);
