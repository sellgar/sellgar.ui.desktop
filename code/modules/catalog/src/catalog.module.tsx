import { UseBindings, Metadata } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { CatalogBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(CatalogBindings)
@Metadata({ title: 'Каталог' })
@Module({
  view: ModuleView,
})
export class CatalogModule {}
