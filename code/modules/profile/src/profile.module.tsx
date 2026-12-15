import { Metadata, UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { ProfileBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(ProfileBindings)
@Metadata({ title: 'Личные данные' })
@Module({ view: ModuleView })
export class ProfileModule {}
