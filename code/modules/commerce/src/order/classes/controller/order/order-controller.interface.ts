import type { ControllerArgs, WithParams, WithPayload, WithProps } from '@sellgar/app';

import type { OrderPageEntity } from './domain/order-page.entity';
import type { OrderPropsInput } from './input/order-props.input';

export abstract class OrderControllerInterface {
  abstract loader(
    args: ControllerArgs<WithParams<{ externalUuid: string }, WithProps<OrderPropsInput>>>,
  ): Promise<OrderPageEntity>;

  abstract action(
    args: ControllerArgs<WithParams<{ externalUuid: string }, WithProps<OrderPropsInput, WithPayload<string>>>>,
  ): Promise<void>;
}
