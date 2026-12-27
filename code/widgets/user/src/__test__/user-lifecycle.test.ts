import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  type BindingRegistryInterface,
  Controller,
  type ControllerArgs,
  Feature,
  NotificationServiceInterface,
  SessionRuntimeStateInterface,
  UseBindings,
} from '@sellgar/app';
import { Application, type ApplicationConfiguratorInterface, Layout, Module, Route, Router } from '@sellgar/app/next';

import { AuthenticationRequiredServiceInterface } from '@feature/authentication-required';
import { AuthenticationServiceInterface, CartEntity, CartServiceInterface } from '@library/domain';

import { WidgetRuntimeRegistry } from '../../../../library/sellgar.app.ui/core/widget/runtime/widget-runtime-registry';
import { CartWidget } from '../../../cart/src/cart.widget';
import { CartPreloadProvider } from '../../../cart/src/cart-preload.provider';
import { CartQuantityControllerInterface } from '../../../cart/src/classes/controller/quantity/cart-quantity-controller.interface';
import { UserControllerInterface } from '../classes/controller/user/user-controller.interface';
import { UserWidget } from '../user.widget';
import { UserPreloadProvider } from '../user-preload.provider';

@Layout({ view: ({ children }) => children, providers: [UserPreloadProvider, CartPreloadProvider] })
class TestLayout {}

@Module({ view: () => null })
class TestModule {}

abstract class TestRoute {}

abstract class SignInControllerInterface {
  abstract action(args: ControllerArgs): void;
}

@Controller()
class SignInController implements SignInControllerInterface {
  action({ session }: ControllerArgs): void {
    session.setAuthenticated();
  }
}

class SignInBindings {
  register(registry: BindingRegistryInterface): void {
    registry.bind(SignInControllerInterface).to(SignInController);
  }
}

@UseBindings(SignInBindings)
@Feature()
class SignInFeature {}

for (const authenticated of [true, false]) {
  test(
    `sign-out from a user widget allows the authentication dialog after ${authenticated ? 'authenticated startup' : 'sign-in without reload'}`,
    { timeout: 3000 },
    async () => {
      let dialogs = 0;
      let mutations = 0;

      class TestBindings {
        register(registry: BindingRegistryInterface): void {
          registry.bind(AuthenticationServiceInterface).toConstantValue({ signOut: async () => {} });
          registry.bind(AuthenticationRequiredServiceInterface).toConstantValue({
            open: () => {
              dialogs++;
            },
          });
          registry.bind(NotificationServiceInterface).toConstantValue({ show: () => ({ id: 'test', close() {} }) });
          registry.bind(CartServiceInterface).toConstantValue({
            get: async () => Object.assign(new CartEntity(), { uuid: 'cart', version: '1', items: [] }),
            changeQuantity: async () => {
              mutations++;
            },
          });
        }
      }

      @UseBindings(TestBindings)
      class TestApplication extends Application {
        protected configure(app: ApplicationConfiguratorInterface): void {
          app.router(
            new Router({
              routes: [
                new Route({
                  layouts: [TestLayout],
                  routes: [new Route({ token: TestRoute, load: async () => ({ TestModule }) })],
                }),
              ],
            }),
          );
          app.features([SignInFeature]);
        }

        get user() {
          return this.getDependency(WidgetRuntimeRegistry).get({
            ownerScope: this.getRouterRuntime().getBranchSnapshot().routes[0]!.getRouteScope(),
            token: UserWidget,
          })!;
        }

        addToCart() {
          return this.getDependency(WidgetRuntimeRegistry)
            .get({
              ownerScope: this.getRouterRuntime().getBranchSnapshot().routes[0]!.getRouteScope(),
              token: CartWidget,
            })!
            .action(CartQuantityControllerInterface, {
              cart: null,
              recordUuid: 'record',
              quantity: 1,
            });
        }

        signIn() {
          return this.getFeaturesRuntime().action(SignInControllerInterface, undefined);
        }
      }

      const app = new TestApplication({
        routerBridge: {
          runtimeRetention: 'release',
          async initialize({ navigate }) {
            await navigate.to(TestRoute);
          },
          commit() {},
          back() {},
          dispose() {},
        },
      });

      app.compose();
      if (authenticated) app.getDependency(SessionRuntimeStateInterface).setAuthenticated();
      else app.getDependency(SessionRuntimeStateInterface).setAnonymous();

      try {
        await app.initialize();
        if (!authenticated) await app.signIn();

        const user = app.user;

        await user.action(UserControllerInterface, 'sign-out');
        assert.equal(app.lifecycle.phase, 'ready');
        assert.equal(app.getDependency(SessionRuntimeStateInterface).phase, 'anonymous');
        assert.notEqual(app.user, user);
        await app.addToCart();
        assert.equal(dialogs, 1);
        assert.equal(mutations, 0);
      } finally {
        await app.dispose();
      }
    },
  );
}
