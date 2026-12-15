import type { CartEntity } from '../../domain/cart.entity.ts';

export interface ChangeCartQuantityInput {
  readonly cart: CartEntity;
  readonly recordUuid: string;
  readonly quantity: number;
}
