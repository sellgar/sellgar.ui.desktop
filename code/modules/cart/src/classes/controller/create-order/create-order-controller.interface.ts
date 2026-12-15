import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { CreateOrderInput } from './input/create-order.input';

export abstract class CreateOrderControllerInterface {
  abstract action(args: ControllerArgs<WithPayload<CreateOrderInput>>): Promise<void>;
}
