import React from 'react';

import { Inject, UseBindings } from '@sellgar/app';
import { Feature } from '@sellgar/app/next';

import { AuthenticationRequiredBindings } from './classes/classes.bindings';
import { AuthenticationRequiredService } from './classes/service/authentication-required/authentication-required.service';
import { FeatureView } from './view/feature.view';

@UseBindings(AuthenticationRequiredBindings)
@Feature({ presentation: { layer: 'modal', view: <FeatureView /> } })
export class AuthenticationRequiredFeature {
  constructor(@Inject(AuthenticationRequiredService) private readonly authentication: AuthenticationRequiredService) {}

  dispose(): void {
    this.authentication.close();
  }
}
