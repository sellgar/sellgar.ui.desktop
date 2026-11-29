import React from 'react';

import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import { CatalogBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(CatalogBindings)
@Module({
  view: ModuleView,
  exception: (
    <Typography size="caption-l" weight="regular">
      <p role="alert">Не удалось открыть страницу</p>
    </Typography>
  ),
})
export class CatalogModule {}
