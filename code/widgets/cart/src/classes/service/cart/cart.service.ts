import { Inject, Injectable, isHttpException, NotificationServiceInterface } from '@sellgar/app';

import { type CartEntity, type CartItemMutationEntity, CartServiceInterface } from '@library/domain';

import { CartWidgetServiceInterface } from '../../../cart-service.interface';
import { CartStore } from '../../store/cart/cart.store';

@Injectable()
export class CartWidgetService extends CartWidgetServiceInterface {
  private sessionRequests = new AbortController();

  private loading: Promise<void> | undefined;

  constructor(
    @Inject(CartServiceInterface) private readonly carts: CartServiceInterface,
    @Inject(CartStore) private readonly state: CartStore,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {
    super();
  }

  async getCart(signal: AbortSignal): Promise<CartEntity> {
    signal.throwIfAborted();
    await this.loadCart(signal);
    signal.throwIfAborted();
    const cart = this.state.getSnapshot().cart;

    if (!cart) throw new Error('Cart preparation completed without a Cart.');

    return cart;
  }

  getSnapshot = () => this.state.getSnapshot();

  subscribe = (listener: () => void) => this.state.subscribe(listener);

  clearCart(): void {
    this.sessionRequests.abort();
    this.sessionRequests = new AbortController();
    this.loading = undefined;
    this.state.clear();
  }

  dispose(): void {
    this.sessionRequests.abort();
  }

  async loadCart(operationSignal: AbortSignal): Promise<void> {
    operationSignal.throwIfAborted();
    if (this.state.getSnapshot().loaded) return Promise.resolve();

    if (this.loading) return this.loading;

    const loading = this.readCart(AbortSignal.any([operationSignal, this.sessionRequests.signal])).finally(() => {
      if (this.loading === loading) this.loading = undefined;
    });

    this.loading = loading;

    return loading;
  }

  async setQuantity(recordUuid: string, quantity: number, operationSignal?: AbortSignal): Promise<void> {
    if (this.state.getSnapshot().busy) throw new Error('Дождитесь завершения изменения корзины.');

    const sessionSignal = this.sessionRequests.signal;
    const signal = operationSignal ? AbortSignal.any([operationSignal, sessionSignal]) : sessionSignal;

    const item = this.state.getSnapshot().cart?.items.find((entry) => entry.recordUuid === recordUuid);

    this.state.begin(recordUuid, quantity < (item?.quantity ?? 0) ? 'decrease' : 'increase');

    try {
      const result =
        quantity === 0 && item
          ? await this.carts.removeItem(recordUuid, item.version, signal)
          : item
            ? await this.carts.setItemQuantity(recordUuid, { quantity, version: item.version }, signal)
            : await this.carts.addItem({ recordUuid, quantity }, signal);

      signal.throwIfAborted();
      await this.waitForCart(result, signal);

      this.state.finish();

      return;
    } catch (error) {
      if (signal.aborted) throw error;

      if (isHttpException(error) && error.status === 409) {
        try {
          await this.readCart(signal);
        } catch (refreshError) {
          if (signal.aborted) throw refreshError;
          // readCart records the load failure; retain the original command error.
        }
      }

      const failure = this.describeFailure(error, recordUuid);

      this.state.finish(failure);
      this.notifications.show({
        status: 'destructive',
        placement: 'top-center',
        autoClose: true,
        title: 'Не удалось обновить корзину',
        description: failure.message,
      });
      throw failure;
    } finally {
      if (
        !sessionSignal.aborted &&
        this.state.getSnapshot().busy &&
        this.state.getSnapshot().activeRecordUuid === recordUuid
      )
        this.state.finish();
    }
  }

  private describeFailure(error: unknown, recordUuid: string): Error {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      return new Error(
        'Изменение сохранено, но обновление корзины задерживается. Дождитесь восстановления соединения.',
        { cause: error },
      );
    }

    if (isHttpException(error) && error.status === 409) {
      const message = this.state.getSnapshot().cart?.items.find((item) => item.recordUuid === recordUuid)?.message;

      return new Error(message ?? 'Количество изменилось или товар недоступен. Попробуйте снова.', {
        cause: error,
      });
    }

    if (isHttpException(error) && error.status === 401) {
      return new Error('Сессия завершена. Обновите страницу и попробуйте снова.', { cause: error });
    }

    return new Error('Не удалось изменить количество в корзине. Попробуйте ещё раз.', { cause: error });
  }

  private waitForCart(result: CartItemMutationEntity, operationSignal: AbortSignal): Promise<void> {
    const signal = AbortSignal.any([operationSignal, AbortSignal.timeout(10000)]);

    return new Promise((resolve, reject) => {
      const cleanup = () => {
        unsubscribe();
        signal.removeEventListener('abort', aborted);
      };
      const changed = () => {
        const cart = this.state.getSnapshot().cart;

        if (cart?.uuid === result.cartUuid && BigInt(cart.version) >= BigInt(result.cartVersion)) {
          cleanup();
          resolve();
        }
      };
      const aborted = () => {
        cleanup();
        reject(signal.reason);
      };
      const unsubscribe = this.state.subscribe(changed);

      signal.addEventListener('abort', aborted, { once: true });
      if (signal.aborted) aborted();
      else changed();
    });
  }

  private async readCart(signal: AbortSignal): Promise<void> {
    try {
      const cart = await this.carts.get(signal);

      signal.throwIfAborted();
      this.state.load(cart);
    } catch (error) {
      if (signal.aborted) throw error;

      this.state.failToLoad();
      throw error;
    }
  }
}
