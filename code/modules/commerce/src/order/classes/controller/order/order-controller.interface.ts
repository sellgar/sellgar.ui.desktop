import type { ControllerArgs, WithParams } from '@sellgar/app';

import type { OrderPageEntity } from './domain/order-page.entity';

export abstract class OrderControllerInterface {
  abstract loader(args: ControllerArgs<WithParams<{ uuid: string }>>): Promise<OrderPageEntity>;

  abstract action(args: ControllerArgs<WithParams<{ uuid: string }>>): Promise<void>;

  abstract observe(revalidate: () => Promise<unknown>): () => void;

  abstract copyLink(orderUuid: string): Promise<void>;
}
