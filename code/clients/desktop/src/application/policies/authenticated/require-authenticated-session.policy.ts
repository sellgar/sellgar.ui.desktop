import { Inject, Policy, PolicyInterface, type PolicyResult } from '@sellgar/app';
import type { RouteRuntimeContextInterface } from '@sellgar/app';

import { SessionContextInterface } from '@library/session';

@Policy()
export class RequireAuthenticatedSessionPolicy extends PolicyInterface<RouteRuntimeContextInterface> {
  constructor(@Inject(SessionContextInterface) private readonly sessions: SessionContextInterface) {
    super();
  }

  execute(): PolicyResult {
    return { type: Boolean(this.sessions.getCurrent()?.userUuid) ? 'pass' : 'fail' };
  }
}
