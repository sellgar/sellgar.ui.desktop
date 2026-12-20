import { Inject, Injectable } from '@sellgar/app';

import { ReceivingGatewayInterface } from '../data/gateway/receiving-gateway.interface';
import type { PickupPointEntity } from '../domain/pickup-point.entity';
import type { ReceivingMethodEntity } from '../domain/receiving-method.entity';
import { ReceivingServiceInterface } from './receiving-service.interface';

@Injectable()
export class ReceivingService implements ReceivingServiceInterface {
  constructor(@Inject(ReceivingGatewayInterface) private readonly gateway: ReceivingGatewayInterface) {}

  methods(signal?: AbortSignal): Promise<ReceivingMethodEntity[]> {
    return this.collect((nextToken) => this.gateway.methods(nextToken, signal), signal);
  }

  pickupPoints(signal?: AbortSignal): Promise<PickupPointEntity[]> {
    return this.collect((nextToken) => this.gateway.pickupPoints(nextToken, signal), signal);
  }

  private async collect<T>(
    read: (nextToken?: string) => Promise<{ items: T[]; meta: { nextToken: string | null } }>,
    signal?: AbortSignal,
  ): Promise<T[]> {
    const items: T[] = [];
    const cursors = new Set<string>();
    let nextToken: string | undefined;

    do {
      signal?.throwIfAborted();
      const page = await read(nextToken);

      items.push(...page.items);
      nextToken = page.meta.nextToken ?? undefined;
      if (nextToken !== undefined) {
        if (cursors.has(nextToken)) throw new Error('Receiving pagination did not advance');

        cursors.add(nextToken);
      }
    } while (nextToken !== undefined);

    return items;
  }
}
