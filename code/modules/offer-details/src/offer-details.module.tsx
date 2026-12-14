import { UseBindings, Metadata } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { OfferDetailsBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(OfferDetailsBindings)
@Metadata({ title: 'Товар' })
@Module({
  view: ModuleView,
})
export class OfferDetailsModule {}
