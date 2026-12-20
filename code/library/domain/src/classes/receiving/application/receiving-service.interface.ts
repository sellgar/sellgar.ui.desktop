import type { PickupPointEntity } from '../domain/pickup-point.entity';
import type { ReceivingMethodEntity } from '../domain/receiving-method.entity';

export abstract class ReceivingServiceInterface {
  abstract methods(signal?: AbortSignal): Promise<ReceivingMethodEntity[]>;

  abstract pickupPoints(signal?: AbortSignal): Promise<PickupPointEntity[]>;
}
