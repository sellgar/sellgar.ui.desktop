import type { ControllerArgs, WithProps } from '@sellgar/app';

import type { CategoryNavigationWidgetProps } from '../../../category-navigation-widget.props';
import type { CategoryNavigationResultEntity } from './domain/category-navigation-result.entity';

export abstract class CategoryNavigationControllerInterface {
  abstract loader(
    args: ControllerArgs<WithProps<CategoryNavigationWidgetProps>>,
  ): Promise<CategoryNavigationResultEntity>;
}
