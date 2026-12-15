import type { CartEntity } from '@library/domain';

export interface CartQuantityInput {
  readonly cart: CartEntity;
  readonly recordUuid: string;
  readonly quantity: number;
}
