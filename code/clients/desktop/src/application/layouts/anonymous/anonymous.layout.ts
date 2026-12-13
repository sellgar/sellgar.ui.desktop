import { Layout } from '@sellgar/app/next';

import { RequireAnonymousSessionPolicy } from '../../policies/anonymous/require-anonymous-session.policy';
import { BoundaryView } from '../boundary-view/boundary.view';

@Layout({
  view: BoundaryView,
  canMatch: [RequireAnonymousSessionPolicy],
  canAction: [RequireAnonymousSessionPolicy],
  onForbidden: { redirectTo: '/' },
})
export class AnonymousLayout {}
