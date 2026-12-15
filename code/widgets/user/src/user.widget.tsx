import { UseBindings } from '@sellgar/app';
import { Widget, WidgetDefinition } from '@sellgar/app/next';

import { UserBindings } from './classes/classes.bindings';
import { WidgetView } from './view/widget.view';

@UseBindings(UserBindings)
@Widget({ view: WidgetView })
export class UserWidget extends WidgetDefinition {}
