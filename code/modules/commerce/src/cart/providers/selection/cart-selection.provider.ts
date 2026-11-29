import {
  Inject,
  Provider,
  type ProviderActivateContextInterface,
  ProviderInterface,
  RevalidateServiceInterface,
} from '@sellgar/app';

import { CartWidgetServiceInterface } from '@widget/cart';

import { CartSelectionControllerInterface } from '../../classes/controller/selection/cart-selection-controller.interface';

@Provider()
export class CartSelectionProvider extends ProviderInterface {
  constructor(
    @Inject(CartWidgetServiceInterface) private readonly carts: CartWidgetServiceInterface,
    @Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface,
  ) {
    super();
  }

  activate({ signal }: ProviderActivateContextInterface) {
    let previous = this.carts.getSnapshot();
    const refresh = () => {
      if (!signal.aborted)
        void this.revalidation.revalidate(CartSelectionControllerInterface, { signal }).catch(() => undefined);
    };
    const unsubscribe = this.carts.subscribe(() => {
      const current = this.carts.getSnapshot();
      const changed = current.cart !== previous.cart || current.failedToLoad !== previous.failedToLoad;

      previous = current;
      if (changed) refresh();
    });

    return unsubscribe;
  }

  dispose(): void {}
}
