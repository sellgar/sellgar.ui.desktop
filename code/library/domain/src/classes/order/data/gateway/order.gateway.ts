import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Inject, Injectable, RequestExecutorInterface } from '@sellgar/app';

import { resolveGatewayUrl } from '@library/domain/gateway-url';

import { ConfigInterface } from '../../../../infrastructure/config/config.interface.ts';
import { HttpClientInterface } from '../../../../infrastructure/http-client/http-client.interface.ts';
import { OrderEntity } from '../../domain/order.entity.ts';
import { OrderConfirmationEntity } from '../../domain/order-confirmation.entity.ts';
import { CancelOrderDto } from './dto/cancel-order.dto.ts';
import { ConfirmOrderDto } from './dto/confirm-order.dto.ts';
import { CreateDraftDto } from './dto/create-draft.dto.ts';
import { OrderLinkDto } from './dto/order-link.dto.ts';
import { OrderReferenceDto } from './dto/order-reference.dto.ts';
import { PayOrderDto } from './dto/pay-order.dto.ts';
import type { CancelOrderInput } from './input/cancel-order.input.ts';
import type { ConfirmOrderInput } from './input/confirm-order.input.ts';
import type { CreateOrderDraftInput } from './input/create-order-draft.input.ts';
import type { OrderLinkInput } from './input/order-link.input.ts';
import type { PayOrderInput } from './input/pay-order.input.ts';
import { OrderGatewayInterface } from './order-gateway.interface.ts';

@Injectable()
export class OrderGateway implements OrderGatewayInterface {
  constructor(
    @Inject(ConfigInterface) private readonly config: ConfigInterface,
    @Inject(HttpClientInterface) private readonly http: HttpClientInterface,
    @Inject(RequestExecutorInterface) private readonly requests: RequestExecutorInterface,
  ) {}

  async createDraft(input: CreateOrderDraftInput, signal?: AbortSignal): Promise<OrderEntity> {
    const body = await this.entity(CreateDraftDto, input);

    return this.order(await this.request('/v1/orders/drafts', body, signal));
  }

  async get(externalUuid: string, signal?: AbortSignal): Promise<OrderEntity> {
    const reference = await this.entity(OrderReferenceDto, { externalUuid });

    return this.order(await this.request(`/v1/orders/${reference.externalUuid}`, undefined, signal));
  }

  async confirm(
    externalUuid: string,
    input: ConfirmOrderInput,
    signal?: AbortSignal,
  ): Promise<OrderConfirmationEntity> {
    const reference = await this.entity(OrderReferenceDto, { externalUuid });
    const body = await this.entity(ConfirmOrderDto, input);

    const confirmation = await this.entity(
      OrderConfirmationEntity,
      await this.request(`/v1/orders/${reference.externalUuid}/confirm`, body, signal),
    );

    confirmation.order = this.prepareOrder(confirmation.order);

    return confirmation;
  }

  async pay(externalUuid: string, input: PayOrderInput, signal?: AbortSignal): Promise<OrderEntity> {
    const reference = await this.entity(OrderReferenceDto, { externalUuid });
    const body = await this.entity(PayOrderDto, input);

    return this.order(await this.request(`/v1/orders/${reference.externalUuid}/pay`, body, signal));
  }

  async cancel(externalUuid: string, input: CancelOrderInput, signal?: AbortSignal): Promise<OrderEntity> {
    const reference = await this.entity(OrderReferenceDto, { externalUuid });
    const command = await this.entity(CancelOrderDto, input);

    return this.order(await this.request(`/v1/orders/${reference.externalUuid}/cancel`, command, signal));
  }

  async cancelLinked(link: OrderLinkInput, input: CancelOrderInput, signal?: AbortSignal): Promise<OrderEntity> {
    const reference = await this.entity(OrderLinkDto, link);
    const command = await this.entity(CancelOrderDto, input);

    return this.order(await this.request('/v1/order-links/cancel', { ...reference, ...command }, signal));
  }

  async getLinked(input: OrderLinkInput, signal?: AbortSignal): Promise<OrderEntity> {
    const body = await this.entity(OrderLinkDto, input);

    return this.order(await this.request('/v1/order-links/resolve', body, signal));
  }

  async payLinked(input: OrderLinkInput, command: PayOrderInput, signal?: AbortSignal): Promise<OrderEntity> {
    const link = await this.entity(OrderLinkDto, input);
    const body = await this.entity(PayOrderDto, command);

    return this.order(await this.request('/v1/order-links/pay', { ...link, ...body }, signal));
  }

  private async order(value: unknown): Promise<OrderEntity> {
    const order = await this.entity(OrderEntity, value);

    return this.prepareOrder(order);
  }

  private prepareOrder(order: OrderEntity): OrderEntity {
    for (const item of order.snapshot.items)
      item.imageUrl = item.imagePath ? this.config.getImageUrlByPath(item.imagePath, item.imageSource!) : null;

    return order;
  }

  private request(path: string, body: object | undefined, signal?: AbortSignal): Promise<unknown> {
    return this.requests.run({ scope: `order:${path}` }, (request) =>
      this.http.request(resolveGatewayUrl(path, this.config.getGatewayUrl()), {
        method: body ? 'POST' : 'GET',
        body,
        withSession: true,
        signal: signal ? AbortSignal.any([signal, request.signal]) : request.signal,
      }),
    );
  }

  private async entity<T extends object>(type: ClassConstructor<T>, value: unknown): Promise<T> {
    const entity = plainToInstance(type, value, { excludeExtraneousValues: true });

    await validateOrReject(entity);

    return entity;
  }
}
