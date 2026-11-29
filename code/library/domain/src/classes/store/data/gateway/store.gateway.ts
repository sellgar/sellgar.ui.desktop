import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Inject, Injectable, RequestExecutorInterface } from '@sellgar/app';

import { resolveGatewayUrl } from '@library/domain/gateway-url';

import { ConfigInterface } from '../../../../infrastructure/config/config.interface.ts';
import { HttpClientInterface } from '../../../../infrastructure/http-client/http-client.interface.ts';
import { StoreOfferEntity } from '../../domain/store-offer.entity.ts';
import { StoreOfferDetailsEntity } from '../../domain/store-offer-details.entity.ts';
import { StoreOfferResultEntity } from '../../domain/store-offer-result.entity.ts';
import { StoreQueryDto } from './dto/store-query.dto.ts';
import { StoreOfferMapper } from './mapper/store-offer.mapper.ts';
import { StoreGatewayInterface } from './store-gateway.interface.ts';

@Injectable()
export class StoreGateway implements StoreGatewayInterface {
  constructor(
    @Inject(ConfigInterface) private readonly config: ConfigInterface,
    @Inject(HttpClientInterface) private readonly httpClient: HttpClientInterface,
    @Inject(RequestExecutorInterface) private readonly requestExecutor: RequestExecutorInterface,
  ) {}

  async getAll(
    brandCode?: string | string[],
    categoryUuid?: string | string[],
    signal?: AbortSignal,
    limit?: number,
    nextToken?: string,
  ): Promise<StoreOfferResultEntity> {
    const dto = plainToInstance(StoreQueryDto, { brandCode, categoryUuid, limit, nextToken });

    await validateOrReject(dto);
    const url = resolveGatewayUrl('/v1/products', this.config.getGatewayUrl());

    if (dto.brandCode !== undefined) {
      for (const code of Array.isArray(dto.brandCode) ? dto.brandCode : [dto.brandCode])
        url.searchParams.append('brandCode', code);
    }

    if (dto.categoryUuid !== undefined) {
      for (const uuid of Array.isArray(dto.categoryUuid) ? dto.categoryUuid : [dto.categoryUuid])
        url.searchParams.append('categoryUuid', uuid);
    }

    if (dto.limit !== undefined) url.searchParams.set('limit', String(dto.limit));

    if (dto.nextToken !== undefined) url.searchParams.set('nextToken', dto.nextToken);

    const result = await this.requestExecutor.run({ scope: 'store-offers:list' }, (request) =>
      this.httpClient.get(url, signal ? AbortSignal.any([signal, request.signal]) : request.signal),
    );
    const entity = await this.toEntity(StoreOfferResultEntity, result);

    entity.items = await Promise.all(entity.items.map((offer) => this.toOffer(offer)));

    return entity;
  }

  async findOfferByUuid(uuid: string, signal?: AbortSignal): Promise<StoreOfferDetailsEntity> {
    const result = await this.requestExecutor.run({ scope: `store-offer:${uuid}` }, (request) =>
      this.httpClient.get(
        resolveGatewayUrl(`/v1/offers/${encodeURIComponent(uuid)}`, this.config.getGatewayUrl()),
        signal ? AbortSignal.any([signal, request.signal]) : request.signal,
      ),
    );
    const entity = await this.toEntity(StoreOfferDetailsEntity, result);

    entity.offer = await this.toOffer(entity.offer);
    entity.siblingOffers = await Promise.all(entity.siblingOffers.map((offer) => this.toOffer(offer)));

    return entity;
  }

  private toOffer(offer: StoreOfferEntity): Promise<StoreOfferEntity> {
    return this.toEntity(StoreOfferEntity, StoreOfferMapper.toOffer(offer, this.config));
  }

  private async toEntity<T extends object>(type: ClassConstructor<T>, result: unknown): Promise<T> {
    const entity = plainToInstance(type, result, { excludeExtraneousValues: true });

    await validateOrReject(entity);

    return entity;
  }
}
