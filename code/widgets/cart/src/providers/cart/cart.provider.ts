import {
  Inject,
  Provider,
  ProviderInterface,
  type RuntimeContextInterface,
  SessionRuntimeStateInterface,
} from '@sellgar/app';

import { CartChangesHubInterface } from '../../classes/hub/cart-changes/cart-changes-hub.interface';
import { CartWidgetService } from '../../classes/service/cart/cart.service';
import { CartStore } from '../../classes/store/cart/cart.store';

@Provider()
export class CartProvider extends ProviderInterface {
  private readonly requests = new AbortController();

  constructor(
    @Inject(CartWidgetService) private readonly cart: CartWidgetService,
    @Inject(CartChangesHubInterface) private readonly hub: CartChangesHubInterface,
    @Inject(CartStore) private readonly state: CartStore,
    @Inject(SessionRuntimeStateInterface) private readonly sessions: SessionRuntimeStateInterface,
  ) {
    super();
  }

  async prepare({ signal }: RuntimeContextInterface): Promise<void> {
    if (this.sessions.phase !== 'authenticated') {
      this.cart.clearCart();

      return;
    }

    if (!this.cart.getSnapshot().loaded) await this.cart.loadCart(AbortSignal.any([signal, this.requests.signal]));
  }

  activate({ signal }: RuntimeContextInterface) {
    if (typeof window === 'undefined') return;

    const requestSignal = AbortSignal.any([signal, this.requests.signal]);
    let unsubscribeHub =
      this.sessions.phase === 'authenticated'
        ? this.hub.subscribe((cart) => {
            if (requestSignal.aborted) return;

            const current = this.state.getSnapshot().cart;

            if (!current || current.shop.uuid !== cart.shop.uuid) return;

            this.state.load(cart);
          })
        : undefined;
    const disconnect = async () => {
      const unsubscribe = unsubscribeHub;

      unsubscribeHub = undefined;
      await unsubscribe?.();
    };
    const unsubscribeSession = this.sessions.subscribe(() => {
      this.requests.abort();
      this.cart.clearCart();
      void disconnect();
    });

    return async () => {
      unsubscribeSession();
      this.requests.abort();
      await disconnect();
    };
  }

  dispose(): void {
    this.requests.abort();
  }
}
