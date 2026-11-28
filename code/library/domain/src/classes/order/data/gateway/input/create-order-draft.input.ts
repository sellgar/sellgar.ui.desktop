import type { SelectedOrderItemInput } from './selected-order-item.input.ts';

export interface CreateOrderDraftInput {
  commandId: string;
  cartUuid: string;
  items: SelectedOrderItemInput[];
}
