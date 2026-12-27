import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { CartQuantityInput } from './input/cart-quantity.input';

export type CartQuantityPending = ReadonlyMap<string, 'increase' | 'decrease'>;

export abstract class CartQuantityControllerInterface {
  abstract readonly pending: CartQuantityPending;

  abstract subscribe(listener: () => void): () => void;

  abstract enqueue(
    input: CartQuantityInput,
    submit: (input: CartQuantityInput) => Promise<boolean | undefined>,
  ): Promise<boolean | undefined>;

  abstract action(args: ControllerArgs<WithPayload<CartQuantityInput>>): Promise<boolean>;
}
