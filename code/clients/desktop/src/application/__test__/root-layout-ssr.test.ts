import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import React from 'react';
import { renderToString } from 'react-dom/server';

import {
  type BindingRegistryInterface,
  NotificationServiceInterface,
  param,
  segments,
  UnauthorizedException,
  UseBindings,
} from '@sellgar/app';
import {
  Application,
  type ApplicationConfiguratorInterface,
  type ApplicationFactory,
  Module,
  Route,
  Router,
} from '@sellgar/app/next';

import { AuthenticationRequiredServiceInterface } from '@feature/authentication-required';
import { RootLayout } from '@layout/root';
import {
  AuthenticationServiceInterface,
  CartServiceInterface,
  ProfileEntity,
  ProfileServiceInterface,
  StoreAccountingRecordEntity,
} from '@library/domain';
import { CatalogRoute, CategoriesRoute } from '@library/navigation';
import { CartAction, useCart } from '@widget/cart';

import {
  createCart,
  other,
  uuid,
} from '../../../../../library/domain/src/classes/cart/application/__test__/cart.fixture';
import { startRoutingApplication } from '../../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';
import { ResolveAuthStateInitializer } from '../initializers/resolve-auth-state.initializer';

const records = [
  Object.assign(new StoreAccountingRecordEntity(), {
    uuid,
    article: 'SIZE-M',
    clarifications: [{ position: 0, value: 'M' }],
    currentPrice: null,
    inventory: { available: 10 },
  }),
  Object.assign(new StoreAccountingRecordEntity(), {
    uuid: other,
    article: 'SIZE-L',
    clarifications: [{ position: 0, value: 'L' }],
    currentPrice: null,
    inventory: { available: 10 },
  }),
];

const Content = () => {
  const { cart } = useCart();

  return React.createElement(
    React.Fragment,
    null,
    React.createElement('div', null, 'catalog quantity: ', cart?.items[0]?.quantity ?? 0),
    React.createElement(CartAction, { name: 'Test offer', records }),
  );
};

@Module({ view: Content })
class CatalogModule {}

for (const authenticated of [false, true]) {
  test(`root layout renders prepared ${authenticated ? 'authenticated' : 'anonymous'} header through SSR transfer without browser reads`, async () => {
    let profileReads = 0;
    let cartReads = 0;
    const profile = Object.assign(new ProfileEntity(), { user: { uuid: 'customer' }, person: null });

    const unused = async (): Promise<never> => {
      throw new Error('Unexpected command during SSR restoration');
    };

    class Bindings {
      register(registry: BindingRegistryInterface) {
        registry.bind(ProfileServiceInterface).toConstantValue({
          get: async () => {
            profileReads++;

            if (!authenticated) throw new UnauthorizedException('Anonymous');

            return profile;
          },
          update: unused,
        });
        registry.bind(AuthenticationServiceInterface).toConstantValue({
          signOut: unused,
          login: unused,
          issueSocketTicket: unused,
          requestCode: unused,
          verifyCode: unused,
          setPassword: unused,
        });
        registry.bind(AuthenticationRequiredServiceInterface).toConstantValue({ open() {} });
        registry.bind(NotificationServiceInterface).toConstantValue({ show: () => ({ id: 'test', close() {} }) });
        registry.bind(CartServiceInterface).toConstantValue({
          get: async () => {
            cartReads++;

            return createCart(2);
          },
          changeQuantity: unused,
          subscribe: () => async () => {},
        });
      }
    }
    @UseBindings(Bindings)
    class TestApplication extends Application {
      protected configure(config: ApplicationConfiguratorInterface) {
        config.initializers([ResolveAuthStateInitializer]);
        config.components({ fallback: React.createElement('span', null, 'UNPREPARED_WIDGET') });
        config.router(
          new Router({
            routes: [
              new Route({
                layouts: [RootLayout],
                routes: [
                  new Route({ token: CatalogRoute, load: async () => ({ CatalogModule }) }),
                  new Route({
                    token: CategoriesRoute,
                    address: segments('catalog', param('[[...path]]')),
                    load: async () => ({ CatalogModule }),
                  }),
                ],
              }),
            ],
          }),
        );
      }
    }
    const factory: ApplicationFactory = (context) => new TestApplication({ routerBridge: context!.routerBridge! });
    const server = await startRoutingApplication(factory, {}, new ServerBridge('/'));
    let browser: Awaited<ReturnType<typeof startRoutingApplication>> | undefined;
    const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

    try {
      const ServerView = server.app.createView();
      const html = renderToString(React.createElement(ServerView));

      assert.doesNotMatch(html, /UNPREPARED_WIDGET/, 'every visible widget uses its prepared runtime during SSR');
      assert.match(html, authenticated ? /Профиль/ : /Войти/);
      if (authenticated) {
        assert.match(html, /aria-label="Количество Test offer · M в корзине"/);
        assert.match(html, /aria-valuenow="2"/);
      } else assert.doesNotMatch(html, /role="spinbutton"/);

      assert.match(html, authenticated ? /catalog quantity: <!-- -->2/ : /catalog quantity: <!-- -->0/);
      const snapshot = JSON.parse(JSON.stringify(captureRoutingSnapshot(server.app, '/')));

      Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
      browser = await startRoutingApplication(factory, { snapshot: snapshot.states }, new ServerBridge('/'), snapshot);
      const BrowserView = browser.app.createView();
      const restored = renderToString(React.createElement(BrowserView));

      assert.doesNotMatch(restored, /UNPREPARED_WIDGET/);
      assert.equal(restored, html, 'hydration restores the same complete layout');
      assert.match(restored, authenticated ? /Профиль/ : /Войти/);
      assert.equal(profileReads, 1, 'profile is read only on the server');
      assert.equal(cartReads, authenticated ? 1 : 0, 'cart is read only by its server widget loader');
    } finally {
      await browser?.dispose();
      if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
      else Reflect.deleteProperty(globalThis, 'window');

      await server.dispose();
    }
  });
}
