import type { CancelOrderInput } from '../data/gateway/input/cancel-order.input.ts';
import type { ConfirmOrderInput } from '../data/gateway/input/confirm-order.input.ts';
import type { CreateOrderDraftInput } from '../data/gateway/input/create-order-draft.input.ts';
import type { OrderLinkInput } from '../data/gateway/input/order-link.input.ts';
import type { PayOrderInput } from '../data/gateway/input/pay-order.input.ts';
import type { OrderEntity } from '../domain/order.entity.ts';
import type { OrderConfirmationEntity } from '../domain/order-confirmation.entity.ts';

export abstract class OrderServiceInterface {
  abstract createDraft(input: CreateOrderDraftInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract get(externalUuid: string, signal?: AbortSignal): Promise<OrderEntity>;

  abstract confirm(
    externalUuid: string,
    input: ConfirmOrderInput,
    signal?: AbortSignal,
  ): Promise<OrderConfirmationEntity>;

  abstract pay(externalUuid: string, input: PayOrderInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract cancel(externalUuid: string, input: CancelOrderInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract cancelLinked(link: OrderLinkInput, input: CancelOrderInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract getLinked(input: OrderLinkInput, signal?: AbortSignal): Promise<OrderEntity>;

  abstract payLinked(input: OrderLinkInput, command: PayOrderInput, signal?: AbortSignal): Promise<OrderEntity>;
}
