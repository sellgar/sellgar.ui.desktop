import React from 'react';

import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import { CartBindings } from './classes/classes.bindings';
import { CartSelectionProvider } from './providers/selection/cart-selection.provider';
import { ModuleView } from './view/module.view';

@UseBindings(CartBindings)
@Module({
  providers: [CartSelectionProvider],
  view: ModuleView,
  exception: (
    <Typography size="caption-l">
      <p role="alert">Не удалось открыть страницу. Попробуйте обновить её.</p>
    </Typography>
  ),
})
export class CartModule {}
