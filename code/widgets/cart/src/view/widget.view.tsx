'use client';

import React from 'react';

import { useLoaderData } from '@sellgar/app/next';

import { CartControllerInterface } from '../classes/controller/cart/cart-controller.interface';
import { CartPopover } from './control/popover';

export const WidgetView: React.FC = () => {
  const cart = useLoaderData(CartControllerInterface);

  return cart ? <CartPopover /> : null;
};
