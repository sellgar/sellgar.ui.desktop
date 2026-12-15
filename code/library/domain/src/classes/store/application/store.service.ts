import { Inject, Injectable } from '@sellgar/app';

import type { StoreOfferQueryInput } from '../data/gateway/input/store-offer-query.input.ts';
import { StoreGatewayInterface } from '../data/gateway/store-gateway.interface.ts';
import type { StoreOfferDetailsEntity } from '../domain/store-offer-details.entity.ts';
import type { StoreOfferResultEntity } from '../domain/store-offer-result.entity.ts';
import { StoreServiceInterface } from './store-service.interface.ts';

@Injectable()
export class StoreService implements StoreServiceInterface {
  constructor(@Inject(StoreGatewayInterface) private readonly storeGateway: StoreGatewayInterface) {}

  getAll(input?: StoreOfferQueryInput, signal?: AbortSignal): Promise<StoreOfferResultEntity> {
    return this.storeGateway.getAll(input, signal);
  }

  findOfferByUuid(uuid: string, signal?: AbortSignal): Promise<StoreOfferDetailsEntity> {
    return this.storeGateway.findOfferByUuid(uuid, signal);
  }
}
