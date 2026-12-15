import type { CartEntity } from '@library/domain';

export interface OfferCartQuantityInput {
  readonly cart: CartEntity | null;
  readonly recordUuid: string;
  readonly quantity: number;
}
