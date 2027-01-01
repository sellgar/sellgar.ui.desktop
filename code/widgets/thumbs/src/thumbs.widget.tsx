import { Widget, WidgetDefinition } from '@sellgar/app/next';

import type { ThumbsWidgetProps } from './thumbs-widget.props';
import { WidgetView } from './view/widget.view';

@Widget<ThumbsWidgetProps>({ view: WidgetView, fallback: false })
export class ThumbsWidget extends WidgetDefinition<ThumbsWidgetProps> {}
