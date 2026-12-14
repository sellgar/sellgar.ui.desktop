import type { ControllerArgs, WithParams, WithPayload } from '@sellgar/app';


export abstract class OrderCancellationControllerInterface {
  abstract action(
    args: ControllerArgs<WithParams<{ externalUuid: string }, WithPayload<string>>>,
  ): Promise<void>;
}
