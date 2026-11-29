import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { OfferDetailsBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(OfferDetailsBindings)
@Module({
  view: ModuleView,
})
export class OfferDetailsModule {}
