'use client';

import React from 'react';

import { reactive, useLoaderData } from '@sellgar/app/next';
import { Badge, Button, Popover } from '@sellgar/kit';
import { ShoppingCart2LineIcon } from '@sellgar/kit/icons';

import { CartControllerInterface } from '../../../classes/controller/cart/cart-controller.interface';
import { Content } from '../content';

export const CartPopover: React.FC = reactive(() => {
  const cart = useLoaderData(CartControllerInterface);
  const [open, setOpen] = React.useState(false);
  const quantity = cart?.items.reduce((total, item) => total + item.quantity, 0) ?? 0;

  return (
    <Popover open={open} onOpenChange={setOpen} placement="bottom-end">
      <Popover.Trigger>
        <Button
          type="button"
          style="ghost"
          size="md"
          leadIcon={<ShoppingCart2LineIcon />}
          badge={quantity > 0 ? <Badge label={quantity} color="blue" size="xs" shape="pill" /> : undefined}
          aria-label={quantity > 0 ? `Корзина, товаров: ${quantity}` : 'Корзина'}
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          Корзина
        </Button>
      </Popover.Trigger>
      <Popover.Content>
        <Content onClose={() => setOpen(false)} />
      </Popover.Content>
    </Popover>
  );
});
