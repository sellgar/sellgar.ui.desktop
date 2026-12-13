import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { SignInBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(SignInBindings)
@Module({ view: ModuleView })
export class SignInModule {}
