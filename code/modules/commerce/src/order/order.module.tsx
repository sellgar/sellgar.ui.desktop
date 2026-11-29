import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { OrderBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(OrderBindings)
@Module({
  view: ModuleView,
})
export class OrderModule {}
