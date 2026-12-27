import { Controller, Inject, NotificationServiceInterface } from '@sellgar/app';

import { AuthenticationRequiredServiceInterface } from '@feature/authentication-required';
import { CartServiceInterface } from '@library/domain';

import { CartQuantityControllerInterface, type CartQuantityPending } from './cart-quantity-controller.interface';
import type { CartQuantityInput } from './input/cart-quantity.input';

@Controller()
export class CartQuantityController implements CartQuantityControllerInterface {
  private pendingRecords: CartQuantityPending = new Map();

  private readonly listeners = new Set<() => void>();

  private readonly jobs = new Map<string, Promise<boolean | undefined>>();

  private tail: Promise<unknown> = Promise.resolve();

  private disposed = false;

  get pending(): CartQuantityPending {
    return this.pendingRecords;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);

    return () => {
      this.listeners.delete(listener);
    };
  }

  enqueue(input: CartQuantityInput, submit: (input: CartQuantityInput) => Promise<boolean | undefined>) {
    const existing = this.jobs.get(input.recordUuid);

    if (existing) return existing;

    if (this.disposed) return Promise.resolve(false);

    const current = input.cart?.items.find((item) => item.recordUuid === input.recordUuid)?.quantity ?? 0;

    this.pendingRecords = new Map(this.pendingRecords).set(
      input.recordUuid,
      input.quantity < current ? 'decrease' : 'increase',
    );
    // The framework action is exclusive. Queue other records without blocking their controls.
    const job = this.tail
      .then(() => (this.disposed ? false : submit(input)))
      .catch(() => false)
      .finally(() => {
        this.jobs.delete(input.recordUuid);
        const pending = new Map(this.pendingRecords);

        pending.delete(input.recordUuid);
        this.pendingRecords = pending;
        this.listeners.forEach((listener) => listener());
      });

    this.jobs.set(input.recordUuid, job);
    this.tail = job;
    this.listeners.forEach((listener) => listener());

    return job;
  }

  dispose(): void {
    this.disposed = true;
    this.listeners.clear();
  }

  constructor(
    @Inject(CartServiceInterface) private readonly carts: CartServiceInterface,
    @Inject(AuthenticationRequiredServiceInterface)
    private readonly authentication: AuthenticationRequiredServiceInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {}

  async action(args: Parameters<CartQuantityControllerInterface['action']>[0]): Promise<boolean> {
    args.signal.throwIfAborted();
    if (args.session.phase !== 'authenticated') {
      this.authentication.open();

      return false;
    }

    const { cart, recordUuid, quantity } = args.payload;

    if (!cart) throw new Error('Корзина не загружена.');

    try {
      await this.carts.changeQuantity({ cart, recordUuid, quantity }, args.signal);

      return true;
    } catch (error) {
      if (!args.signal.aborted)
        this.notifications.show({
          status: 'destructive',
          placement: 'top-center',
          autoClose: true,
          title: 'Не удалось обновить корзину',
          description: 'Не удалось изменить количество. Попробуйте ещё раз.',
        });

      throw error;
    }
  }
}
