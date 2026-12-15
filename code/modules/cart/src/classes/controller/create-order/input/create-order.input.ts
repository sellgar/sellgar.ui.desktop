import type { CartEntity } from '@library/domain';

export interface CreateOrderInput {
  readonly cart: CartEntity;
  readonly recordUuids: readonly string[];
}
