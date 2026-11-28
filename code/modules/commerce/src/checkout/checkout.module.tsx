import React from 'react';

import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import { CheckoutBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(CheckoutBindings)
@Module({
  view: ModuleView,
  exception: (
    <Typography size="caption-l">
      <p role="alert">Не удалось открыть страницу. Попробуйте обновить её.</p>
    </Typography>
  ),
})
export class CheckoutModule {}
