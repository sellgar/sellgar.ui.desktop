import { Metadata, UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { CartBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(CartBindings)
@Metadata({ title: 'Корзина' })
@Module({
  view: ModuleView,
})
export class CartModule {}
