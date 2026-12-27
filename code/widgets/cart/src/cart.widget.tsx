import { UseBindings } from '@sellgar/app';
import { Widget, WidgetDefinition } from '@sellgar/app/next';

import { CartBindings } from './classes/classes.bindings';
import { CartUpdatesProvider } from './providers/cart-updates/cart-updates.provider';
import { WidgetView } from './view/widget.view';

@UseBindings(CartBindings)
@Widget({ view: WidgetView, providers: [CartUpdatesProvider] })
export class CartWidget extends WidgetDefinition {}
