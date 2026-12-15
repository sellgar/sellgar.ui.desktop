import {
  Inject,
  Provider,
  ProviderInterface,
  type ProviderRuntimeContextInterface,
  WidgetPreloaderInterface,
} from '@sellgar/app';

import { UserWidget } from './user.widget';

@Provider()
export class UserPreloadProvider extends ProviderInterface {
  constructor(@Inject(WidgetPreloaderInterface) private readonly widgets: WidgetPreloaderInterface) {
    super();
  }

  prepare(context: ProviderRuntimeContextInterface) {
    return this.widgets.preload(context, UserWidget);
  }

  dispose(): void {}
}
