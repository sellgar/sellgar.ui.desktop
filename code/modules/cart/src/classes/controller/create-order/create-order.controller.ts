import { Controller, Inject, NavigateServiceInterface } from '@sellgar/app';

import { type CreateOrderDraftInput, OrderServiceInterface } from '@library/domain';
import { CheckoutRoute } from '@library/navigation';

import { CreateOrderControllerInterface } from './create-order-controller.interface';
import { CartSelectionError } from './error/cart-selection.error';
import type { CreateOrderInput } from './input/create-order.input';

@Controller()
export class CreateOrderController implements CreateOrderControllerInterface {
  private command: CreateOrderDraftInput | undefined;

  constructor(
    @Inject(OrderServiceInterface) private readonly orders: OrderServiceInterface,
    @Inject(NavigateServiceInterface) private readonly navigation: Pick<NavigateServiceInterface, 'to'>,
  ) {}

  async action({ payload, signal }: Parameters<CreateOrderControllerInterface['action']>[0]): Promise<void> {
    const command = this.prepareCommand(payload);
    const draft = await this.orders.createDraft(command, signal);

    if (signal.aborted) return;

    await this.navigation.to(CheckoutRoute, { params: { externalUuid: draft.externalUuid } });
  }

  private prepareCommand({ cart, recordUuids }: CreateOrderInput): CreateOrderDraftInput {
    const selected = new Set(recordUuids);

    if (selected.size === 0) throw new CartSelectionError('Выберите товары для оформления.');

    const rows = cart.items.filter((item) => selected.has(item.recordUuid));

    if (rows.length !== selected.size || rows.some((item) => !item.canCheckout))
      throw new CartSelectionError('Выбранные товары изменились или недоступны. Проверьте корзину.');

    const items = rows.map((item) => ({
      recordUuid: item.recordUuid,
      quantity: item.quantity,
      expectedItemVersion: item.version,
    }));

    if (this.command && this.matchesSelection(cart.uuid, items)) return this.command;

    this.command = { commandId: crypto.randomUUID(), cartUuid: cart.uuid, items };

    return this.command;
  }

  private matchesSelection(cartUuid: string, items: CreateOrderDraftInput['items']): boolean {
    return (
      this.command?.cartUuid === cartUuid &&
      this.command.items.length === items.length &&
      this.command.items.every((previous) =>
        items.some(
          (item) =>
            item.recordUuid === previous.recordUuid &&
            item.quantity === previous.quantity &&
            item.expectedItemVersion === previous.expectedItemVersion,
        ),
      )
    );
  }
}
