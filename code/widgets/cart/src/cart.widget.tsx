import { UseBindings } from '@sellgar/app';
import { Widget, WidgetDefinition } from '@sellgar/app/next';

import { CartBindings } from './classes/classes.bindings';
import { WidgetView } from './view/widget.view';

@UseBindings(CartBindings)
@Widget({ view: WidgetView })
export class CartWidget extends WidgetDefinition {}
