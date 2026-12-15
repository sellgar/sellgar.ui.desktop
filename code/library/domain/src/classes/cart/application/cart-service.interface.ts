import type { CartEntity } from '../domain/cart.entity.ts';
import type { ChangeCartQuantityInput } from './input/change-cart-quantity.input.ts';

export abstract class CartServiceInterface {
  abstract get(signal?: AbortSignal): Promise<CartEntity>;

  abstract changeQuantity(input: ChangeCartQuantityInput, signal: AbortSignal): Promise<void>;

  abstract subscribe(changed: (cart: CartEntity) => void | Promise<void>): () => Promise<void>;
}
