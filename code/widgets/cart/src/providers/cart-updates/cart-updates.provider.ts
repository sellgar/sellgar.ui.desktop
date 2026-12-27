import { Inject, Provider, ProviderInterface, type RuntimeContextInterface, updateEntity } from '@sellgar/app';

import { CartEntity, CartServiceInterface } from '@library/domain';

@Provider()
export class CartUpdatesProvider extends ProviderInterface {
  constructor(@Inject(CartServiceInterface) private readonly carts: CartServiceInterface) {
    super();
  }

  activate({ session, signal }: RuntimeContextInterface) {
    if (typeof window === 'undefined' || session.phase !== 'authenticated') return;

    const unsubscribe = this.carts.subscribe((cart) => {
      if (signal.aborted || session.phase !== 'authenticated') return;

      updateEntity(CartEntity, cart, (current) => BigInt(current.version) <= BigInt(cart.version));
    });
    const changedSession = session.subscribe(() => {
      if (session.phase !== 'authenticated') void unsubscribe();
    });

    return async () => {
      changedSession();
      await unsubscribe();
    };
  }

  dispose(): void {}
}
