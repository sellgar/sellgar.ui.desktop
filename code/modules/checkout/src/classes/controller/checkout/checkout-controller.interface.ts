import type { ControllerArgs, WithParams, WithPayload } from '@sellgar/app';

import type { CheckoutPageEntity } from './domain/checkout-page.entity';
import type { CheckoutConfirmationInput } from './input/checkout-confirmation.input';

export abstract class CheckoutControllerInterface {
  abstract loader(args: ControllerArgs<WithParams<{ externalUuid: string }>>): Promise<CheckoutPageEntity>;

  abstract action(
    args: ControllerArgs<WithParams<{ externalUuid: string }, WithPayload<CheckoutConfirmationInput>>>,
  ): Promise<void>;
}
