import type { OrderEntity } from '../../domain/order.entity.ts';
import type { OrderConfirmationEntity } from '../../domain/order-confirmation.entity.ts';
import type { CancelOrderInput } from './input/cancel-order.input.ts';
import type { ConfirmOrderInput } from './input/confirm-order.input.ts';
import type { CreateOrderDraftInput } from './input/create-order-draft.input.ts';
import type { OrderLinkInput } from './input/order-link.input.ts';
import type { PayOrderInput } from './input/pay-order.input.ts';

export abstract class OrderGatewayInterface {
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
