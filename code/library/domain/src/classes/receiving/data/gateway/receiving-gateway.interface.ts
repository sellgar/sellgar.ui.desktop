import type { PickupPointPageEntity } from '../../domain/pickup-point-page.entity';
import type { ReceivingMethodPageEntity } from '../../domain/receiving-method-page.entity';

export abstract class ReceivingGatewayInterface {
  abstract methods(nextToken?: string, signal?: AbortSignal): Promise<ReceivingMethodPageEntity>;

  abstract pickupPoints(nextToken?: string, signal?: AbortSignal): Promise<PickupPointPageEntity>;
}
