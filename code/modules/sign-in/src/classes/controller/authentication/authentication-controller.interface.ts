import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { AuthenticationStateEntity } from '../../service/sign-in-flow/domain/authentication-state.entity';
import type { AuthenticationInput } from './input/authentication.input';

export abstract class AuthenticationControllerInterface {
  abstract loader(args: ControllerArgs): Promise<AuthenticationStateEntity>;

  abstract action(
    args: ControllerArgs<WithPayload<AuthenticationInput>>,
  ): Promise<{ error: { type: 'server'; message: string } } | void>;
}
