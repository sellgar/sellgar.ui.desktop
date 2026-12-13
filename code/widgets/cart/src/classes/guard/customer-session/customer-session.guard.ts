import { Guard, GuardInterface, Inject } from '@sellgar/app';

import { SessionContextInterface } from '@library/session';

@Guard()
export class CustomerSessionGuard extends GuardInterface<unknown> {
  constructor(@Inject(SessionContextInterface) private readonly sessions: SessionContextInterface) {
    super();
  }

  execute(): boolean {
    return Boolean(this.sessions.getCurrent()?.userUuid);
  }
}
