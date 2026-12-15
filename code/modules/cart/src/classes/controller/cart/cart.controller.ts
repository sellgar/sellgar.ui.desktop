import { Controller, Inject } from '@sellgar/app';

import { CartServiceInterface } from '@library/domain';

import { CartControllerInterface } from './cart-controller.interface';

@Controller()
export class CartController implements CartControllerInterface {
  constructor(@Inject(CartServiceInterface) private readonly carts: CartServiceInterface) {}

  loader(args: Parameters<CartControllerInterface['loader']>[0]) {
    return this.carts.get(args.signal);
  }
}
