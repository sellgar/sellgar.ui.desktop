import { Controller, Inject, NotificationServiceInterface } from '@sellgar/app';

import { type CartItemEntity, type CreateOrderDraftInput, OrderServiceInterface } from '@library/domain';
import { CartWidgetServiceInterface } from '@widget/cart';

import { CommerceNavigationInterface } from '../../../../infrastructure/commerce-navigation.interface';
import { CartControllerInterface } from './cart-controller.interface';
import { CartSelectionError } from './error/cart-selection.error';

@Controller()
export class CartController implements CartControllerInterface {
  private pending: CreateOrderDraftInput | null = null;

  private selectionKey = '';

  constructor(
    @Inject(CartWidgetServiceInterface) private readonly carts: CartWidgetServiceInterface,
    @Inject(OrderServiceInterface) private readonly orders: OrderServiceInterface,
    @Inject(CommerceNavigationInterface) private readonly navigation: CommerceNavigationInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {}

  getSelectionTotal(items: readonly CartItemEntity[]): string | null {
    let total = BigInt(0);
    const centsPerUnit = BigInt(100);

    for (const item of items) {
      if (item.subtotal === null) return null;

      total += BigInt(item.subtotal.replace('.', ''));
    }

    return `${total / centsPerUnit}.${String(total % centsPerUnit).padStart(2, '0')}`;
  }

  async action(args: Parameters<CartControllerInterface['action']>[0]): Promise<void> {
    let destination: string;

    try {
      const state = this.carts.getSnapshot();

      if (state.busy || !state.loaded || !state.cart) throw new CartSelectionError('Дождитесь обновления корзины.');

      const selected = new Set(args.payload.recordUuids);

      if (selected.size === 0) throw new CartSelectionError('Выберите товары для оформления.');

      const items = state.cart.items.filter((item) => selected.has(item.recordUuid));

      if (items.length !== selected.size || items.some((item) => !item.canCheckout))
        throw new CartSelectionError('Выбранные товары изменились или недоступны. Проверьте корзину.');

      const selection = {
        cartUuid: state.cart.uuid,
        items: items.map((item) => ({
          recordUuid: item.recordUuid,
          quantity: item.quantity,
          expectedItemVersion: item.version,
        })),
      };
      const key = JSON.stringify(selection);

      if (!this.pending || key !== this.selectionKey) {
        this.pending = { ...selection, commandId: crypto.randomUUID() };
        this.selectionKey = key;
      }

      const draft = await this.orders.createDraft(this.pending, args.signal);

      args.signal.throwIfAborted();
      destination = `/checkout/${draft.externalUuid}`;
    } catch (error) {
      if (args.signal.aborted) throw error;

      this.notifications.show({
        status: 'destructive',
        placement: 'top-center',
        autoClose: true,
        title: 'Не удалось перейти к оформлению',
        description:
          error instanceof CartSelectionError ? error.message : 'Проверьте выбранные товары и попробуйте ещё раз.',
      });
      throw error;
    }

    await this.navigation.to(destination);
  }
}
