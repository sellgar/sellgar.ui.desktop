import { Layout } from '@sellgar/app/next';

import { CartPreloadProvider } from '@widget/cart';
import { UserPreloadProvider } from '@widget/user';

import { CartUpdatesProvider } from './providers/cart-updates/cart-updates.provider';

import { LayoutView } from './view/layout.view';

@Layout({ view: LayoutView, providers: [CartPreloadProvider, UserPreloadProvider, CartUpdatesProvider] })
export class RootLayout {}
