import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { CatalogBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(CatalogBindings)
@Module({
  view: ModuleView,
})
export class CatalogModule {}
