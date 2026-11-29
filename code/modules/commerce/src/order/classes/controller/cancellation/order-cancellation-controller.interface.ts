import type { ControllerArgs, WithParams, WithPayload, WithProps } from '@sellgar/app';

import type { OrderPropsInput } from '../order/input/order-props.input';

export abstract class OrderCancellationControllerInterface {
  abstract action(
    args: ControllerArgs<WithParams<{ externalUuid: string }, WithProps<OrderPropsInput, WithPayload<string>>>>,
  ): Promise<void>;
}
