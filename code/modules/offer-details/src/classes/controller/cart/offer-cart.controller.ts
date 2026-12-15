import { Controller, Inject, NotificationServiceInterface } from '@sellgar/app';

import { AuthenticationRequiredServiceInterface } from '@feature/authentication-required';
import { CartServiceInterface } from '@library/domain';

import { OfferCartControllerInterface } from './offer-cart-controller.interface';

@Controller()
export class OfferCartController implements OfferCartControllerInterface {
  constructor(
    @Inject(CartServiceInterface) private readonly carts: CartServiceInterface,
    @Inject(AuthenticationRequiredServiceInterface)
    private readonly authentication: AuthenticationRequiredServiceInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {}

  loader(args: Parameters<OfferCartControllerInterface['loader']>[0]) {
    return args.session.phase === 'authenticated' ? this.carts.get(args.signal) : Promise.resolve(null);
  }

  async action(args: Parameters<OfferCartControllerInterface['action']>[0]): Promise<void> {
    args.signal.throwIfAborted();
    if (args.session.phase !== 'authenticated') {
      this.authentication.open();

      return;
    }

    const { cart, recordUuid, quantity } = args.payload;

    if (!cart) throw new Error('Корзина не загружена.');

    try {
      await this.carts.changeQuantity({ cart, recordUuid, quantity }, args.signal);
    } catch (error) {
      if (!args.signal.aborted)
        this.notifications.show({
          status: 'destructive',
          placement: 'top-center',
          autoClose: true,
          title: 'Не удалось обновить корзину',
          description: 'Не удалось изменить количество. Попробуйте ещё раз.',
        });

      throw error;
    }
  }
}
