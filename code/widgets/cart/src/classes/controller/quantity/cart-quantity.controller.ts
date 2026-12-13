import { Controller, GuardFailure, Inject, UseGuards } from '@sellgar/app';

import { CartWidgetServiceInterface } from '../../../cart-service.interface';
import { CartCommandSessionGuard } from '../../guard/cart-command-session/cart-command-session.guard';
import { CartQuantityControllerInterface } from './cart-quantity-controller.interface';

@Controller()
export class CartQuantityController implements CartQuantityControllerInterface {
  constructor(@Inject(CartWidgetServiceInterface) private readonly cart: CartWidgetServiceInterface) {}

  @UseGuards(CartCommandSessionGuard.configure().failureStrategy(GuardFailure.returnUndefined()))
  async action(
    args: Parameters<CartQuantityControllerInterface['action']>[0],
  ): ReturnType<CartQuantityControllerInterface['action']> {
    await this.cart.setQuantity(args.payload.recordUuid, args.payload.quantity, args.signal);

    return true;
  }
}
