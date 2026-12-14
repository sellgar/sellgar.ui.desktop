import React from 'react';

import { Metadata, UseBindings } from '@sellgar/app';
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
import { ResolveAuthStateInitializer } from './initializers/resolve-auth-state.initializer';
import { NotificationView } from './presentations/notification';
import { OrderConfirmationView } from './presentations/order-confirmation';
import { router } from './routing/routes';

export function createApplication(context?: ApplicationFactoryContext): Application {
  @UseBindings(DesktopBindings, CartBindings)
  @Metadata({ title: 'Sellgar', description: 'Интернет-магазин' })
  class DesktopApplication extends Application {
    protected configure(app: ApplicationConfiguratorInterface) {
      app.router(router);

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

      app.initializers([ResolveAuthStateInitializer]);

      app.states([StorefrontConfigState, CartApplicationState]);

      app.providers([CartApplicationProvider]);

      app.metrics([]);
    }
  }

  if (!context?.routerBridge) throw new Error('Storefront requires the framework routing bridge.');

  const app = new DesktopApplication({ routerBridge: context.routerBridge });

  app.reporter([]);

  return app;
}
