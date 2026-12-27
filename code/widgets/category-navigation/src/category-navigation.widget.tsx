import { UseBindings } from '@sellgar/app';
import { Widget, WidgetDefinition } from '@sellgar/app/next';

import type { CategoryNavigationWidgetProps } from './category-navigation-widget.props';
import { CategoryNavigationBindings } from './classes/classes.bindings';
import { WidgetView } from './view/widget.view';

@UseBindings(CategoryNavigationBindings)
@Widget<CategoryNavigationWidgetProps>({ view: WidgetView })
export class CategoryNavigationWidget extends WidgetDefinition<CategoryNavigationWidgetProps> {}
