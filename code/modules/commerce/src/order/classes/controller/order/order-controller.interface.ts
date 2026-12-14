import type { ControllerArgs, WithParams, WithPayload } from '@sellgar/app';

import type { OrderPageEntity } from './domain/order-page.entity';

export abstract class OrderControllerInterface {
  abstract loader(
    args: ControllerArgs<WithParams<{ externalUuid: string }>>,
  ): Promise<OrderPageEntity>;

  abstract action(
    args: ControllerArgs<WithParams<{ externalUuid: string }, WithPayload<string>>>,
  ): Promise<void>;
}
