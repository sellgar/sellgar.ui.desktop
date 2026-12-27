import {
  Inject,
  Provider,
  ProviderInterface,
  type ProviderRuntimeContextInterface,
  WidgetPreloaderInterface,
} from '@sellgar/app';

import { CategoryNavigationWidget } from '@widget/category-navigation';

@Provider()
export class CategoryNavigationProvider extends ProviderInterface {
  constructor(@Inject(WidgetPreloaderInterface) private readonly widgets: WidgetPreloaderInterface) {
    super();
  }

  prepare(context: ProviderRuntimeContextInterface) {
    const path = context.params.path;

    if (!Array.isArray(path) || path.length === 0 || !path.every((code): code is string => typeof code === 'string'))
      return;

    return this.widgets.preload(context, CategoryNavigationWidget, { runtimeKey: path.join('/'), props: { path } });
  }

  dispose(): void {}
}
