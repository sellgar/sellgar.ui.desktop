'use client';

import React from 'react';

import type { CartEntity } from '@library/domain';

import type { CartQuantityPending } from '../../classes/controller/quantity/cart-quantity-controller.interface';

interface CartContextValue {
  cart: CartEntity | null;
  ready: boolean;
  busy: boolean;
  pending: CartQuantityPending;
  change(recordUuid: string, quantity: number): Promise<boolean | undefined>;
}

export const CartContext = React.createContext<CartContextValue | null>(null);
