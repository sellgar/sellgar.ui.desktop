import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { CartSelectionResultEntity } from './domain/cart-selection-result.entity';
import type { CartSelectionChangeInput } from './input/cart-selection-change.input';

export abstract class CartSelectionControllerInterface {
  abstract loader(args: ControllerArgs): Promise<CartSelectionResultEntity>;

  abstract action(args: ControllerArgs<WithPayload<CartSelectionChangeInput>>): Promise<void>;
}
