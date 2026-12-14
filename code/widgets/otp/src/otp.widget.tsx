import { UseBindings } from '@sellgar/app';
import { Widget, WidgetDefinition } from '@sellgar/app/next';

import { OtpBindings } from './classes/classes.bindings';
import type { OtpWidgetProps } from './otp-widget.props';
import { WidgetView } from './view/widget.view';

@UseBindings(OtpBindings)
@Widget<OtpWidgetProps>({ view: WidgetView })
export class OtpWidget extends WidgetDefinition<OtpWidgetProps> {}
