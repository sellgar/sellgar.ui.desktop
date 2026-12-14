import { Policy, PolicyInterface, type PolicyResult, type RouteRuntimeContextInterface } from '@sellgar/app';

@Policy()
export class RequireAuthenticatedSessionPolicy extends PolicyInterface<RouteRuntimeContextInterface> {
  execute(context: RouteRuntimeContextInterface): PolicyResult {
    return { type: context.session.phase === 'authenticated' ? 'pass' : 'fail' };
  }
}
