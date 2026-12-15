import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { CartEntity } from '@library/domain';

import type { OfferCartQuantityInput } from './input/offer-cart-quantity.input';

export abstract class OfferCartControllerInterface {
  abstract loader(args: ControllerArgs): Promise<CartEntity | null>;

  abstract action(args: ControllerArgs<WithPayload<OfferCartQuantityInput>>): Promise<void>;
}
