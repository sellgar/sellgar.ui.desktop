import type { ControllerArgs } from '@sellgar/app';

export abstract class SignInControllerInterface {
  abstract action(args: ControllerArgs): Promise<void>;
}
