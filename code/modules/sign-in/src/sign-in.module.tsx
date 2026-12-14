import { UseBindings, Metadata } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { SignInBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(SignInBindings)
@Metadata({ title: 'Вход' })
@Module({ view: ModuleView })
export class SignInModule {}
