import React from 'react';

import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { CartBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(CartBindings)
@Module({ view: ModuleView, exception: <p role="alert">Не удалось открыть страницу. Попробуйте обновить её.</p> })
export class CartModule {}
