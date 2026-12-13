import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { SignInInput } from './input/sign-in.input';
import type { SignInResult } from './result/sign-in.result';

export abstract class SignInControllerInterface {
  abstract action(args: ControllerArgs<WithPayload<SignInInput>>): Promise<SignInResult | void>;
}
