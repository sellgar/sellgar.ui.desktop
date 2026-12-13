import { Layout } from '@sellgar/app/next';

import { RequireAuthenticatedSessionPolicy } from '../../policies/authenticated/require-authenticated-session.policy';
import { BoundaryView } from '../boundary-view/boundary.view';

@Layout({
  view: BoundaryView,
  canMatch: [RequireAuthenticatedSessionPolicy],
  canAction: [RequireAuthenticatedSessionPolicy],
  onForbidden: { redirectTo: '/sign-in' },
})
export class PrivateLayout {}
