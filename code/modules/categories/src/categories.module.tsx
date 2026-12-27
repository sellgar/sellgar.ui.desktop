import { Metadata, UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { CategoriesBindings } from './classes/classes.bindings';
import { CategoryNavigationProvider } from './providers/category-navigation/category-navigation.provider';
import { ModuleView } from './view/module.view';

@UseBindings(CategoriesBindings)
@Metadata({ title: 'Категории' })
@Module({ view: ModuleView, providers: [CategoryNavigationProvider] })
export class CategoriesModule {}
