'use client';

import React from 'react';

import { CartContext } from './cart-context';

export const useCartContext = () => {
  const cart = React.useContext(CartContext);

  if (!cart) throw new Error('Компонент корзины должен находиться внутри CartProvider.');

  return cart;
};
