import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { CartBindings } from './classes/classes.bindings';
import { CartSelectionProvider } from './providers/selection/cart-selection.provider';
import { ModuleView } from './view/module.view';

@UseBindings(CartBindings)
@Module({
  providers: [CartSelectionProvider],
  view: ModuleView,
})
export class CartModule {}
