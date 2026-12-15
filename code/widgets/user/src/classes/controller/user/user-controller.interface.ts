import type { ControllerArgs, WithPayload } from '@sellgar/app';

export abstract class UserControllerInterface {
  abstract action(args: ControllerArgs<WithPayload<'sign-in' | 'sign-out'>>): Promise<void>;
}
