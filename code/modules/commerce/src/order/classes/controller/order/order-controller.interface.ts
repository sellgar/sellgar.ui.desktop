import type { ControllerArgs, WithParams, WithProps } from '@sellgar/app';

import type { OrderPageEntity } from './domain/order-page.entity';
import type { OrderPropsInput } from './input/order-props.input';

export abstract class OrderControllerInterface {
  abstract loader(
    args: ControllerArgs<WithParams<{ uuid: string }, WithProps<OrderPropsInput>>>,
  ): Promise<OrderPageEntity>;

  abstract action(args: ControllerArgs<WithParams<{ uuid: string }, WithProps<OrderPropsInput>>>): Promise<void>;
}
