import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  type BindingRegistryInterface,
  Controller,
  type ControllerArgs,
  Feature,
  NotificationServiceInterface,
  segments,
  SessionRuntimeStateInterface,
  UseBindings,
  type WithPayload,
} from '@sellgar/app';
import { Application, type ApplicationConfiguratorInterface, Layout, Module, Route, Router } from '@sellgar/app/next';

import { AuthenticationRequiredServiceInterface } from '@feature/authentication-required';
import { CartEntity, CartServiceInterface, OrderServiceInterface } from '@library/domain';

import { CartUpdatesProvider } from '../../../../layouts/root/src/providers/cart-updates/cart-updates.provider';
import { createCart } from '../../../../library/domain/src/classes/cart/application/__test__/cart.fixture';
import { WidgetRuntimeRegistry } from '../../../../library/sellgar.app.ui/core/widget/runtime/widget-runtime-registry';
import {
  type ApplicationFactory,
  startRoutingApplication,
} from '../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';
import { CartModule } from '../../../../modules/cart/src/cart.module';
import { CartControllerInterface as CartPageController } from '../../../../modules/cart/src/classes/controller/cart/cart-controller.interface';
import { OfferCartController } from '../../../../modules/offer-details/src/classes/controller/cart/offer-cart.controller';
import { OfferCartControllerInterface } from '../../../../modules/offer-details/src/classes/controller/cart/offer-cart-controller.interface';
import { CartWidget } from '../cart.widget';
import { CartPreloadProvider } from '../cart-preload.provider';
import { CartControllerInterface as WidgetCartController } from '../classes/controller/cart/cart-controller.interface';

@Layout({ view: ({ children }) => children, providers: [CartPreloadProvider, CartUpdatesProvider] })
class TestLayout {}

class OfferBindings {
  register(registry: BindingRegistryInterface) {
    registry.bind(OfferCartControllerInterface).to(OfferCartController);
  }
}
@UseBindings(OfferBindings)
@Module({ view: () => null })
class OfferModule {}
class PageRoute {}
abstract class SessionControllerInterface {
  abstract action(args: ControllerArgs<WithPayload<boolean>>): void;
}
@Controller()
class SessionController implements SessionControllerInterface {
  action({ session, payload }: ControllerArgs<WithPayload<boolean>>) {
    if (payload) session.setAuthenticated();
    else session.setAnonymous();
  }
}
class SessionBindings {
  register(registry: BindingRegistryInterface) {
    registry.bind(SessionControllerInterface).to(SessionController);
  }
}
@UseBindings(SessionBindings)
@Feature()
class SessionFeature {}

const setup = (page: 'cart' | 'offer' = 'cart', authenticated = true, failed = false) => {
  let reads = 0;
  let subscriptions = 0;
  let disposals = 0;
  let dialogs = 0;
  const handlers = new Set<(cart: CartEntity) => void | Promise<void>>();
  const service: CartServiceInterface = {
    get: async (signal) => {
      signal?.throwIfAborted();
      reads++;
      if (failed) throw new Error('Cart unavailable');

      return createCart(2);
    },
    changeQuantity: async () => {
      throw new Error('Unused');
    },
    subscribe: (changed) => {
      subscriptions++;
      handlers.add(changed);
      let active = true;

      return async () => {
        if (!active) return;

        active = false;
        handlers.delete(changed);
        disposals++;
      };
    },
  };
  const factory: ApplicationFactory = (context) => {
    class Bindings {
      register(registry: BindingRegistryInterface) {
        registry.bind(CartServiceInterface).toConstantValue(service);
        registry.bind(OrderServiceInterface).toConstantValue({});
        registry.bind(NotificationServiceInterface).toConstantValue({ show: () => ({ id: 'test', close() {} }) });
        registry.bind(AuthenticationRequiredServiceInterface).toConstantValue({
          open() {
            dialogs++;
          },
        });
      }
    }
    @UseBindings(Bindings)
    class TestApplication extends Application {
      protected configure(config: ApplicationConfiguratorInterface) {
        config.router(
          new Router({
            routes: [
              new Route({
                layouts: [TestLayout],
                routes: [
                  new Route({
                    token: PageRoute,
                    address: segments(page),
                    load: async () => ({ Module: page === 'cart' ? CartModule : OfferModule }),
                  }),
                ],
              }),
            ],
          }),
        );
        config.features([SessionFeature]);
      }

      override compose() {
        super.compose();
        if (authenticated) this.getDependency(SessionRuntimeStateInterface).setAuthenticated();
        else this.getDependency(SessionRuntimeStateInterface).setAnonymous();
      }
    }

    return new TestApplication({ routerBridge: context!.routerBridge! });
  };

  return {
    factory,
    service,
    reads: () => reads,
    subscriptions: () => subscriptions,
    disposals: () => disposals,
    dialogs: () => dialogs,
    emit: async (cart: CartEntity) => {
      for (const handler of handlers) await handler(cart);
    },
  };
};
const pageRuntime = (app: Application) => app.getRouterRuntime().getBranchSnapshot().routes.at(-1)!;
const widgetRuntime = (app: Application) =>
  app.getDependency(WidgetRuntimeRegistry).get({
    ownerScope: app.getRouterRuntime().getBranchSnapshot().routes[0]!.getRouteScope(),
    token: CartWidget,
  })!;

test('SSR transfers independent widget and CartModule loader results without browser GETs or an application Cart state', async () => {
  const server = setup();
  const started = await startRoutingApplication(server.factory, {}, new ServerBridge('/cart'));
  let serialized: string;

  try {
    assert.equal(server.reads(), 2);
    const page = pageRuntime(started.app).getLoaderData(CartPageController);
    const widget = widgetRuntime(started.app).getLoaderData(WidgetCartController);

    assert.ok(page instanceof CartEntity);
    assert.ok(widget instanceof CartEntity);
    assert.notEqual(page, widget);
    serialized = JSON.stringify(captureRoutingSnapshot(started.app, '/cart'));
    assert.equal(server.subscriptions(), 0);
  } finally {
    await started.dispose();
  }
  const snapshot = JSON.parse(serialized);

  assert.equal('cart' in snapshot.states, false);
  const browser = setup();
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
  const hydrated = await startRoutingApplication(
    browser.factory,
    { snapshot: snapshot.states },
    new ServerBridge('/cart'),
    snapshot,
  );

  try {
    const page = pageRuntime(hydrated.app).getLoaderData(CartPageController);
    const widget = widgetRuntime(hydrated.app).getLoaderData(WidgetCartController);

    assert.equal(browser.reads(), 0);
    assert.equal(browser.subscriptions(), 1);
    assert.ok(page instanceof CartEntity);
    assert.ok(widget instanceof CartEntity);
    assert.notEqual(page, widget);
    await browser.emit(createCart(4, '4'));
    assert.equal(page.items[0].quantity, 4);
    assert.equal(widget.items[0].quantity, 4);
    await browser.emit(createCart(1, '1'));
    assert.equal(page.items[0].quantity, 4);
    assert.equal(widget.items[0].quantity, 4);
  } finally {
    await hydrated.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
  assert.equal(browser.disposals(), 1);
});

test('anonymous offer opens authentication without cart HTTP; sign-in prepares independent loaders and sign-out releases delivery', async () => {
  const f = setup('offer', false);
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
  const started = await startRoutingApplication(f.factory, {}, new ServerBridge('/offer'), {
    bootUrl: '/offer',
    states: {},
    modules: [],
    transfer: { version: 1, entries: [] },
  });

  try {
    assert.equal(f.reads(), 0);
    assert.equal(f.subscriptions(), 0);
    assert.equal(pageRuntime(started.app).getLoaderData(OfferCartControllerInterface), null);
    await pageRuntime(started.app).action(OfferCartControllerInterface, {
      cart: null,
      recordUuid: 'record',
      quantity: 1,
    });
    assert.equal(f.dialogs(), 1);
    assert.equal(started.app.routingSnapshot.decision, null, 'matched route');

    await started.app.getFeaturesRuntime().action(SessionControllerInterface, true);
    assert.equal(
      started.app.getDependency(SessionRuntimeStateInterface).phase,
      'authenticated',
      'session action applied',
    );
    assert.equal(f.reads(), 2, 'authenticated route loaders run');
    assert.equal(f.subscriptions(), 1, 'delivery activated');
    const cart = pageRuntime(started.app).getLoaderData(OfferCartControllerInterface)!;

    assert.ok(cart instanceof CartEntity);
    await f.emit(createCart(3, '3'));
    assert.equal(cart.items[0].quantity, 3);
    await started.app.getFeaturesRuntime().action(SessionControllerInterface, false);
    assert.equal(f.disposals(), 1);
    assert.equal(pageRuntime(started.app).getLoaderData(OfferCartControllerInterface), null);
    assert.equal(widgetRuntime(started.app).getLoaderData(WidgetCartController), null);
    await pageRuntime(started.app).action(OfferCartControllerInterface, {
      cart: null,
      recordUuid: 'record',
      quantity: 1,
    });
    assert.equal(f.dialogs(), 2, 'dialog opens again after sign-out');
    assert.equal(f.reads(), 2, 'authenticated route loaders run');
    await f.emit(createCart(9, '9'));
    assert.equal(cart.items[0].quantity, 3);
  } finally {
    await started.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('failed cart loader fails the module instead of committing a successful empty/loading result', async () => {
  const f = setup('cart', true, true);
  const started = await startRoutingApplication(f.factory, {}, new ServerBridge('/cart'));

  try {
    assert.ok(
      started.app
        .getRouterRuntime()
        .getBranchSnapshot()
        .routes.some((route) => route.getSnapshot().phase === 'failed'),
    );
    assert.equal(f.subscriptions(), 0);
  } finally {
    await started.dispose();
  }
});
