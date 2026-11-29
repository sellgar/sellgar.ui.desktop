import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { CartSelectionInput } from './input/cart-selection.input';

export abstract class CartControllerInterface {
  abstract action(args: ControllerArgs<WithPayload<CartSelectionInput>>): Promise<void>;
}
