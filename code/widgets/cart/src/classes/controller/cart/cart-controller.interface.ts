import type { ControllerArgs } from '@sellgar/app';

import type { CartEntity } from '@library/domain';

export abstract class CartControllerInterface {
  abstract loader(args: ControllerArgs): Promise<CartEntity | null>;
}
