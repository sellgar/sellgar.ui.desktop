import { Controller, Inject } from '@sellgar/app';

import { CartWidgetServiceInterface } from '../../../cart-service.interface';
import { CartQuantityControllerInterface } from './cart-quantity-controller.interface';

@Controller()
export class CartQuantityController implements CartQuantityControllerInterface {
  constructor(@Inject(CartWidgetServiceInterface) private readonly cart: CartWidgetServiceInterface) {}

  async action(args: Parameters<CartQuantityControllerInterface['action']>[0]): Promise<true> {
    await this.cart.setQuantity(args.payload.recordUuid, args.payload.quantity, args.signal);

    return true;
  }
}
