import { Layout } from '@sellgar/app/next';

import { CartPreloadProvider } from '@widget/cart';

import { LayoutView } from './view/layout.view';

@Layout({ view: LayoutView, providers: [CartPreloadProvider] })
export class RootLayout {}
