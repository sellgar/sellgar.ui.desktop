import type { ControllerArgs, WithParams, WithPayload } from '@sellgar/app';

import type { OrderEntity } from '@library/domain';

import type { CheckoutConfirmationInput } from './input/checkout-confirmation.input';

export abstract class CheckoutControllerInterface {
  abstract loader(args: ControllerArgs<WithParams<{ externalUuid: string }>>): Promise<OrderEntity>;

  abstract action(
    args: ControllerArgs<WithParams<{ externalUuid: string }, WithPayload<CheckoutConfirmationInput>>>,
  ): Promise<void>;
}
