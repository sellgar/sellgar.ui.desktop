import { Inject, Injectable } from '@sellgar/app';

import type { CancelOrderInput } from '../data/gateway/input/cancel-order.input.ts';
import type { ConfirmOrderInput } from '../data/gateway/input/confirm-order.input.ts';
import type { CreateOrderDraftInput } from '../data/gateway/input/create-order-draft.input.ts';
import type { OrderLinkInput } from '../data/gateway/input/order-link.input.ts';
import type { PayOrderInput } from '../data/gateway/input/pay-order.input.ts';
import { OrderGatewayInterface } from '../data/gateway/order-gateway.interface.ts';
import { OrderServiceInterface } from './order-service.interface.ts';

@Injectable()
export class OrderService implements OrderServiceInterface {
  constructor(@Inject(OrderGatewayInterface) private readonly gateway: OrderGatewayInterface) {}

  createDraft(input: CreateOrderDraftInput, signal?: AbortSignal) {
    return this.gateway.createDraft(input, signal);
  }

  get(externalUuid: string, signal?: AbortSignal) {
    return this.gateway.get(externalUuid, signal);
  }

  confirm(externalUuid: string, input: ConfirmOrderInput, signal?: AbortSignal) {
    return this.gateway.confirm(externalUuid, input, signal);
  }

  pay(externalUuid: string, input: PayOrderInput, signal?: AbortSignal) {
    return this.gateway.pay(externalUuid, input, signal);
  }

  cancel(externalUuid: string, input: CancelOrderInput, signal?: AbortSignal) {
    return this.gateway.cancel(externalUuid, input, signal);
  }

  cancelLinked(link: OrderLinkInput, input: CancelOrderInput, signal?: AbortSignal) {
    return this.gateway.cancelLinked(link, input, signal);
  }

  getLinked(input: OrderLinkInput, signal?: AbortSignal) {
    return this.gateway.getLinked(input, signal);
  }

  payLinked(input: OrderLinkInput, command: PayOrderInput, signal?: AbortSignal) {
    return this.gateway.payLinked(input, command, signal);
  }
}
