import React from 'react';

import { UseBindings } from '@sellgar/app';
import {
  Application,
  type ApplicationConfiguratorInterface,
  type ApplicationFactoryContext,
  NotificationFeature,
  NotificationPresentation,
  UserRequestFeature,
  UserRequestPresentation,
} from '@sellgar/app/next';

import { AuthenticationRequiredFeature } from '@feature/authentication-required';
import { PageLoader } from '@library/design';
import { CartApplicationProvider, CartApplicationState, CartBindings, CartCommandsFeature } from '@widget/cart';

import { DesktopBindings } from './bindings/desktop.bindings';
import { StorefrontConfigState } from './config/storefront-config.state';
import { NotificationView } from './presentations/notification';
import { OrderConfirmationView } from './presentations/order-confirmation';
import { SessionInitializer } from './session/session.initializer';
import { SessionState } from './session/session.state';

export function createApplication(context?: ApplicationFactoryContext): Application {
  class RequestBindings extends DesktopBindings {
    constructor() {
      super(context);
    }
  }

  @UseBindings(RequestBindings, CartBindings)
  class DesktopApplication extends Application {
    protected configure(app: ApplicationConfiguratorInterface) {
      app.features([
        AuthenticationRequiredFeature,
        CartCommandsFeature,
        UserRequestFeature.configure({
          presentation: UserRequestPresentation.define((registry) => {
            registry.confirm(OrderConfirmationView);
          }),
        }),
        NotificationFeature.configure({
          presentation: NotificationPresentation.define((registry) => {
            registry.info(NotificationView);
            registry.success(NotificationView);
            registry.destructive(NotificationView);
          }),
        }),
      ]);
      app.components({ fallback: React.createElement(PageLoader) });
      app.initializers([SessionInitializer]);
      app.states([StorefrontConfigState, SessionState, CartApplicationState]);
      app.providers([CartApplicationProvider]);
      app.metrics([]);
    }
  }

  const app = new DesktopApplication();

  app.reporter([]);

  return app;
}
