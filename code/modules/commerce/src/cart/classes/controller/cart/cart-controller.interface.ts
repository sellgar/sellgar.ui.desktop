import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { CartItemEntity } from '@library/domain';

import type { CartSelectionInput } from './input/cart-selection.input';

export abstract class CartControllerInterface {
  abstract getSelectionTotal(items: readonly CartItemEntity[]): string | null;

  abstract action(args: ControllerArgs<WithPayload<CartSelectionInput>>): Promise<void>;
}
