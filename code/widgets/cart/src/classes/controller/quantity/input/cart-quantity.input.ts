import type { CartEntity } from '@library/domain';

export interface CartQuantityInput {
  readonly cart: CartEntity | null;
  readonly recordUuid: string;
  readonly quantity: number;
}
