'use client';

import React from 'react';

import { reactive, useController, useLoaderData, useModuleReady, useSubmit } from '@sellgar/app/next';

import { CartControllerInterface } from '../classes/controller/cart/cart-controller.interface';
import { CartQuantityControllerInterface } from '../classes/controller/quantity/cart-quantity-controller.interface';
import { CartContentContext } from './context/cart-content-context';
import { CartContext } from './context/cart-context';
import { CartPopover } from './control/popover';

export const WidgetView: React.FC = reactive(() => {
  const cart = useLoaderData(CartControllerInterface);
  const submit = useSubmit(CartQuantityControllerInterface);
  const ready = useModuleReady();
  const children = React.useContext(CartContentContext);
  const controller = useController(CartQuantityControllerInterface);
  const pending = React.useSyncExternalStore(
    controller.subscribe,
    () => controller.pending,
    () => controller.pending,
  );

  return (
    <CartContext
      value={{
        cart,
        ready,
        busy: pending.size > 0,
        pending,
        change: (recordUuid, quantity) =>
          ready ? controller.enqueue({ cart, recordUuid, quantity }, submit) : Promise.resolve(false),
      }}
    >
      {children === undefined ? cart ? <CartPopover /> : null : children}
    </CartContext>
  );
});
