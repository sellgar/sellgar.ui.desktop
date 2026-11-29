import { instanceToPlain } from 'class-transformer';

import { Controller, Inject, RevalidateServiceInterface } from '@sellgar/app';

import type { CartItemEntity } from '@library/domain';
import { CartWidgetServiceInterface } from '@widget/cart';

import { CartSelectionControllerInterface } from './cart-selection-controller.interface';
import { CartSelectionResultEntity } from './domain/cart-selection-result.entity';

@Controller()
export class CartSelectionController implements CartSelectionControllerInterface {
  private cartUuid: string | null = null;

  private readonly excluded = new Set<string>();

  constructor(
    @Inject(CartWidgetServiceInterface) private readonly carts: CartWidgetServiceInterface,
    @Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface,
  ) {}

  async loader(args: Parameters<CartSelectionControllerInterface['loader']>[0]): Promise<CartSelectionResultEntity> {
    args.signal.throwIfAborted();
    const { cart, failedToLoad } = this.carts.getSnapshot();

    this.useCart(cart?.uuid ?? null);
    const available = cart?.items.filter((item) => item.canCheckout) ?? [];
    const selected = available.filter((item) => !this.excluded.has(item.recordUuid));
    const result = Object.assign(new CartSelectionResultEntity(), {
      cart,
      failedToLoad,
      selectedRecordUuids: selected.map((item) => item.recordUuid),
      availableCount: available.length,
      total: this.total(selected),
    });

    return instanceToPlain(result) as CartSelectionResultEntity;
  }

  async action(args: Parameters<CartSelectionControllerInterface['action']>[0]): Promise<void> {
    args.signal.throwIfAborted();
    const { cart } = this.carts.getSnapshot();

    this.useCart(cart?.uuid ?? null);
    for (const item of cart?.items ?? []) {
      if (!item.canCheckout || (args.payload.target === 'item' && args.payload.recordUuid !== item.recordUuid))
        continue;

      if (args.payload.selected) this.excluded.delete(item.recordUuid);
      else this.excluded.add(item.recordUuid);
    }

    await this.revalidation.revalidate(CartSelectionControllerInterface, { signal: args.signal });
  }

  private useCart(uuid: string | null): void {
    if (uuid === this.cartUuid) return;

    this.cartUuid = uuid;
    this.excluded.clear();
  }

  private total(items: readonly CartItemEntity[]): string | null {
    let total = BigInt(0);
    const centsPerUnit = BigInt(100);

    for (const item of items) {
      if (item.subtotal === null) return null;

      total += BigInt(item.subtotal.replace('.', ''));
    }

    return `${total / centsPerUnit}.${String(total % centsPerUnit).padStart(2, '0')}`;
  }
}
