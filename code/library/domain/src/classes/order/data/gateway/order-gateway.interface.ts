import type { OrderEntity } from '../../domain/order.entity.ts';
import type { OrderConfirmationEntity } from '../../domain/order-confirmation.entity.ts';
import type { ConfirmOrderInput } from './input/confirm-order.input.ts';
import type { CreateOrderDraftInput } from './input/create-order-draft.input.ts';
import type { OrderLinkInput } from './input/order-link.input.ts';

export abstract class OrderGatewayInterface {
  abstract createDraft(input: CreateOrderDraftInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract get(orderUuid: string, signal?: AbortSignal): Promise<OrderEntity>;

  abstract confirm(orderUuid: string, input: ConfirmOrderInput, signal?: AbortSignal): Promise<OrderConfirmationEntity>;

  abstract pay(orderUuid: string, commandId: string, signal?: AbortSignal): Promise<OrderEntity>;

  abstract getLinked(input: OrderLinkInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract payLinked(input: OrderLinkInput, commandId: string, signal?: AbortSignal): Promise<OrderEntity>;
}
