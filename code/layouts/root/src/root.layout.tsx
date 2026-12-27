import { Layout } from '@sellgar/app/next';

import { CartPreloadProvider } from '@widget/cart';
import { UserPreloadProvider } from '@widget/user';

import { LayoutView } from './view/layout.view';

@Layout({ view: LayoutView, providers: [CartPreloadProvider, UserPreloadProvider] })
export class RootLayout {}
