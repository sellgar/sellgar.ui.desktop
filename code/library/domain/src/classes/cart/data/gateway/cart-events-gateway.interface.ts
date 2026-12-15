import type { CartEntity } from '../../domain/cart.entity.ts';

export abstract class CartEventsGatewayInterface {
  abstract subscribe(changed: (cart: CartEntity) => void | Promise<void>): () => Promise<void>;
}
