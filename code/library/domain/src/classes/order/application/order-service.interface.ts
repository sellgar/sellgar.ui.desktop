import type { ConfirmOrderInput } from '../data/gateway/input/confirm-order.input.ts';
import type { CreateOrderDraftInput } from '../data/gateway/input/create-order-draft.input.ts';
import type { OrderLinkInput } from '../data/gateway/input/order-link.input.ts';
import type { OrderEntity } from '../domain/order.entity.ts';
import type { OrderConfirmationEntity } from '../domain/order-confirmation.entity.ts';

export abstract class OrderServiceInterface {
  abstract createDraft(input: CreateOrderDraftInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract get(orderUuid: string, signal?: AbortSignal): Promise<OrderEntity>;

  abstract confirm(orderUuid: string, input: ConfirmOrderInput, signal?: AbortSignal): Promise<OrderConfirmationEntity>;

  abstract pay(orderUuid: string, commandId: string, signal?: AbortSignal): Promise<OrderEntity>;

  abstract getLinked(input: OrderLinkInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract payLinked(input: OrderLinkInput, commandId: string, signal?: AbortSignal): Promise<OrderEntity>;
}
