import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { CartQuantityInput } from './input/cart-quantity.input';

export abstract class CartQuantityControllerInterface {
  abstract action(args: ControllerArgs<WithPayload<CartQuantityInput>>): Promise<true>;
}
