import { Inject, Injectable, isHttpException, updateEntity } from '@sellgar/app';

import { CartEventsGatewayInterface } from '../data/gateway/cart-events-gateway.interface.ts';
import { CartGatewayInterface } from '../data/gateway/cart-gateway.interface.ts';
import { CartEntity } from '../domain/cart.entity.ts';
import type { CartItemMutationEntity } from '../domain/cart-item-mutation.entity.ts';
import { CartServiceInterface } from './cart-service.interface.ts';
import type { ChangeCartQuantityInput } from './input/change-cart-quantity.input.ts';

@Injectable()
export class CartService implements CartServiceInterface {
  constructor(
    @Inject(CartGatewayInterface) private readonly gateway: CartGatewayInterface,
    @Inject(CartEventsGatewayInterface) private readonly events: CartEventsGatewayInterface,
  ) {}

  async get(signal?: AbortSignal): Promise<CartEntity> {
    const cart = await this.gateway.get(signal);

    signal?.throwIfAborted();

    return cart;
  }

  subscribe(changed: (cart: CartEntity) => void | Promise<void>) {
    return this.events.subscribe(changed);
  }

  async changeQuantity(input: ChangeCartQuantityInput, signal: AbortSignal): Promise<void> {
    signal.throwIfAborted();
    const { cart, recordUuid, quantity } = input;
    const item = cart.items.find((entry) => entry.recordUuid === recordUuid);
    // Subscribe before dispatch: the snapshot may arrive before the HTTP acknowledgement.
    let latest: CartEntity = cart;
    let acknowledge: CartItemMutationEntity | undefined;
    let complete!: () => void;
    const received = new Promise<void>((resolve) => {
      complete = resolve;
    });
    const check = () => {
      if (
        acknowledge &&
        latest.uuid === acknowledge.cartUuid &&
        BigInt(latest.version) >= BigInt(acknowledge.cartVersion)
      )
        complete();
    };
    const unsubscribe = this.events.subscribe((snapshot) => {
      if (signal.aborted || snapshot.uuid !== cart.uuid || BigInt(snapshot.version) < BigInt(latest.version)) return;

      latest = snapshot;
      check();
    });

    try {
      acknowledge =
        quantity === 0 && item
          ? await this.gateway.removeItem(recordUuid, item.version, signal)
          : item
            ? await this.gateway.setItemQuantity(recordUuid, { quantity, version: item.version }, signal)
            : await this.gateway.addItem({ recordUuid, quantity }, signal);
      signal.throwIfAborted();
      check();
      const waiting = AbortSignal.any([signal, AbortSignal.timeout(10000)]);

      await new Promise<void>((resolve, reject) => {
        const aborted = () => reject(waiting.reason);

        waiting.addEventListener('abort', aborted, { once: true });
        if (waiting.aborted) aborted();

        void received.then(resolve).finally(() => waiting.removeEventListener('abort', aborted));
      });
      signal.throwIfAborted();
      this.publish(latest);
    } catch (error) {
      if (!signal.aborted && isHttpException(error) && error.status === 409) {
        await this.get(signal)
          .then((cart) => this.publish(cart))
          .catch(() => undefined);
      }

      throw error;
    } finally {
      await unsubscribe();
    }
  }

  private publish(cart: CartEntity): void {
    updateEntity(CartEntity, cart, (current) => BigInt(current.version) <= BigInt(cart.version));
  }
}
