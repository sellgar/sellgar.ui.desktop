import React from 'react';

import { UseBindings } from '@sellgar/app';
import { Module } from '@sellgar/app/next';

import { CheckoutBindings } from './classes/classes.bindings';
import { ModuleView } from './view/module.view';

@UseBindings(CheckoutBindings)
@Module({ view: ModuleView, exception: <p role="alert">Не удалось открыть страницу. Попробуйте обновить её.</p> })
export class CheckoutModule {}
