import { Controller, Inject, NotificationServiceInterface } from '@sellgar/app';

import { CartServiceInterface } from '@library/domain';

import { CartQuantityControllerInterface } from './cart-quantity-controller.interface';

@Controller()
export class CartQuantityController implements CartQuantityControllerInterface {
  constructor(
    @Inject(CartServiceInterface) private readonly carts: CartServiceInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {}

  async action(args: Parameters<CartQuantityControllerInterface['action']>[0]): Promise<true> {
    try {
      await this.carts.changeQuantity(args.payload, args.signal);

      return true;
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
