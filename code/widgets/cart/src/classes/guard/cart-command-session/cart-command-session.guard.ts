import { Guard, Inject } from '@sellgar/app';

import { AuthenticationRequiredServiceInterface } from '@feature/authentication-required';
import { SessionContextInterface } from '@library/session';

import { CustomerSessionGuard } from '../customer-session/customer-session.guard';

@Guard()
export class CartCommandSessionGuard extends CustomerSessionGuard {
  constructor(
    @Inject(SessionContextInterface) sessions: SessionContextInterface,
    @Inject(AuthenticationRequiredServiceInterface)
    private readonly authentication: AuthenticationRequiredServiceInterface,
  ) {
    super(sessions);
  }

  override execute(): boolean {
    const allowed = super.execute();

    if (!allowed) this.authentication.open();

    return allowed;
  }
}
