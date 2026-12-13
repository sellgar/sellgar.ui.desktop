import { Inject, Policy, PolicyInterface, type PolicyResult } from '@sellgar/app';
import type { NextPolicyContext } from '@sellgar/app/next';

import { SessionContextInterface } from '@library/session';

@Policy()
export class RequireAuthenticatedSessionPolicy extends PolicyInterface<NextPolicyContext> {
  constructor(@Inject(SessionContextInterface) private readonly sessions: SessionContextInterface) {
    super();
  }

  execute(): PolicyResult {
    return { type: Boolean(this.sessions.getCurrent()?.userUuid) ? 'pass' : 'fail' };
  }
}
