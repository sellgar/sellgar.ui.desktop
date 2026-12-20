import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Inject, Injectable, RequestExecutorInterface } from '@sellgar/app';

import { ConfigInterface } from '../../../../infrastructure/config/config.interface';
import { resolveGatewayUrl } from '../../../../infrastructure/config/gateway-url';
import { HttpClientInterface } from '../../../../infrastructure/http-client/http-client.interface';
import { PickupPointPageEntity } from '../../domain/pickup-point-page.entity';
import { ReceivingMethodPageEntity } from '../../domain/receiving-method-page.entity';
import { ReceivingGatewayInterface } from './receiving-gateway.interface';

@Injectable()
export class ReceivingGateway implements ReceivingGatewayInterface {
  constructor(
    @Inject(ConfigInterface) private readonly config: ConfigInterface,
    @Inject(HttpClientInterface) private readonly http: HttpClientInterface,
    @Inject(RequestExecutorInterface) private readonly requests: RequestExecutorInterface,
  ) {}

  methods(nextToken?: string, signal?: AbortSignal): Promise<ReceivingMethodPageEntity> {
    return this.page('receiving-methods', ReceivingMethodPageEntity, nextToken, signal);
  }

  pickupPoints(nextToken?: string, signal?: AbortSignal): Promise<PickupPointPageEntity> {
    return this.page('pickup-points', PickupPointPageEntity, nextToken, signal);
  }

  private async page<T extends object>(
    path: string,
    type: ClassConstructor<T>,
    nextToken?: string,
    signal?: AbortSignal,
  ): Promise<T> {
    const url = resolveGatewayUrl(`/v1/fulfillment/${path}`, this.config.getGatewayUrl());

    url.searchParams.set('limit', '100');
    if (nextToken !== undefined) url.searchParams.set('nextToken', nextToken);

    const result = await this.requests.run({ scope: `receiving:${path}`, sessionBound: false }, (request) =>
      this.http.request(url, {
        method: 'GET',
        withSession: true,
        signal: signal ? AbortSignal.any([signal, request.signal]) : request.signal,
      }),
    );
    const page = plainToInstance(type, result, { excludeExtraneousValues: true });

    await validateOrReject(page);

    return page;
  }
}
