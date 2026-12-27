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

import { createCart } from '../../../../library/domain/src/classes/cart/application/__test__/cart.fixture';
import { WidgetRuntimeRegistry } from '../../../../library/sellgar.app.ui/core/widget/runtime/widget-runtime-registry';
import {
  type ApplicationFactory,
  startRoutingApplication,
} from '../../../../library/sellgar.app.ui/next/application/runtime/routing-application';
import { ServerBridge } from '../../../../library/sellgar.app.ui/next/router/bridge/route-bridge';
import { captureRoutingSnapshot } from '../../../../library/sellgar.app.ui/next/router/runtime/routing-snapshot';
import { CartModule } from '../../../../modules/cart/src/cart.module';
import { CartWidget } from '../cart.widget';
import { CartPreloadProvider } from '../cart-preload.provider';
import { CartControllerInterface as WidgetCartController } from '../classes/controller/cart/cart-controller.interface';
import { CartQuantityControllerInterface } from '../classes/controller/quantity/cart-quantity-controller.interface';

@Layout({ view: ({ children }) => children, providers: [CartPreloadProvider] })
class TestLayout {}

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
const widgetRuntime = (app: Application) =>
  app.getDependency(WidgetRuntimeRegistry).get({
    ownerScope: app.getRouterRuntime().getBranchSnapshot().routes[0]!.getRouteScope(),
    token: CartWidget,
  })!;

test('only the widget loads and transfers cart data; CartModule adds no cart GET and hydration restores the same owner', async () => {
  const server = setup();
  const started = await startRoutingApplication(server.factory, {}, new ServerBridge('/cart'));
  let serialized: string;

  try {
    assert.equal(server.reads(), 1);
    const widget = widgetRuntime(started.app).getLoaderData(WidgetCartController);

    assert.ok(widget instanceof CartEntity);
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
    const widget = widgetRuntime(hydrated.app).getLoaderData(WidgetCartController);

    assert.equal(browser.reads(), 0);
    assert.equal(browser.subscriptions(), 1);
    assert.ok(widget instanceof CartEntity);
    await browser.emit(createCart(4, '4'));
    assert.equal(widget.items[0].quantity, 4);
    await browser.emit(createCart(1, '1'));
    assert.equal(widget.items[0].quantity, 4);
  } finally {
    await hydrated.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
  assert.equal(browser.disposals(), 1);
});

test('anonymous offer opens authentication without cart HTTP; sign-in loads only the widget and sign-out releases delivery', async () => {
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
    assert.equal(widgetRuntime(started.app).getLoaderData(WidgetCartController), null);
    await widgetRuntime(started.app).action(CartQuantityControllerInterface, {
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
    assert.equal(f.reads(), 1, 'only the widget loader runs');
    assert.equal(f.subscriptions(), 1, 'delivery activated');
    const cart = widgetRuntime(started.app).getLoaderData(WidgetCartController)!;

    assert.ok(cart instanceof CartEntity);
    await f.emit(createCart(3, '3'));
    assert.equal(cart.items[0].quantity, 3);
    await started.app.getFeaturesRuntime().action(SessionControllerInterface, false);
    assert.equal(f.disposals(), 1);
    assert.equal(widgetRuntime(started.app).getLoaderData(WidgetCartController), null);
    assert.equal(widgetRuntime(started.app).getLoaderData(WidgetCartController), null);
    await widgetRuntime(started.app).action(CartQuantityControllerInterface, {
      cart: null,
      recordUuid: 'record',
      quantity: 1,
    });
    assert.equal(f.dialogs(), 2, 'dialog opens again after sign-out');
    assert.equal(f.reads(), 1, 'only the widget loader runs');
    await f.emit(createCart(9, '9'));
    assert.equal(cart.items[0].quantity, 3);
  } finally {
    await started.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('failed cart widget preload fails its owner instead of inventing an empty cart', async () => {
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

test(
  'widget quantity actions wait for confirmation and update the single cart for every consumer',
  { timeout: 5000 },
  async () => {
    const f = setup();
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    const started = await startRoutingApplication(f.factory, {}, new ServerBridge('/cart'), {
      bootUrl: '/cart',
      states: {},
      modules: [],
      transfer: { version: 1, entries: [] },
    });

    try {
      const runtime = widgetRuntime(started.app);
      const cart = runtime.getLoaderData(WidgetCartController)!;
      let confirm: () => void = () => {};
      const calls: Array<{ recordUuid: string; quantity: number }> = [];
      let mutationStarted: () => void = () => {};
      const whenMutationStarts = new Promise<void>((resolve) => {
        mutationStarted = resolve;
      });

      f.service.changeQuantity = async (input, signal) => {
        assert.equal(input.cart, cart);
        signal.throwIfAborted();
        calls.push({ recordUuid: input.recordUuid, quantity: input.quantity });
        await new Promise<void>((resolve) => {
          confirm = resolve;
          mutationStarted();
        });
      };

      const changed = runtime.action(CartQuantityControllerInterface, {
        cart,
        recordUuid: cart.items[0].recordUuid,
        quantity: 3,
      });

      await whenMutationStarts;
      assert.equal(runtime.getActionState(CartQuantityControllerInterface).inProcess, true);
      assert.equal(cart.items[0].quantity, 2, 'quantity stays confirmed until the socket projection');
      await f.emit(createCart(3, '3'));
      confirm();
      await changed;
      assert.equal(cart.items[0].quantity, 3);
      assert.equal(runtime.getActionState(CartQuantityControllerInterface).inProcess, false);
      assert.deepEqual(calls, [{ recordUuid: cart.items[0].recordUuid, quantity: 3 }]);
      assert.equal(f.reads(), 1);
      assert.equal(f.subscriptions(), 1);
    } finally {
      await started.dispose();
      if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
      else Reflect.deleteProperty(globalThis, 'window');
    }
  },
);

test(
  'record commands share a queue across widget consumers without dropping another record or duplicating a pending one',
  { timeout: 5000 },
  async () => {
    const f = setup();
    const started = await startRoutingApplication(f.factory, {}, new ServerBridge('/cart'));

    try {
      const runtime = widgetRuntime(started.app);
      const controller = runtime.getController(CartQuantityControllerInterface);
      const cart = runtime.getLoaderData(WidgetCartController)!;
      const calls: string[] = [];
      const confirmations: Array<() => void> = [];
      const starts: Array<() => void> = [];
      const nextStart = () => new Promise<void>((resolve) => starts.push(resolve));

      f.service.changeQuantity = async (input) => {
        calls.push(input.recordUuid);
        await new Promise<void>((resolve) => {
          confirmations.push(resolve);
          starts.shift()!();
        });
      };
      const submit = (input: Parameters<typeof controller.enqueue>[0]) =>
        runtime.action(CartQuantityControllerInterface, input) as Promise<boolean | undefined>;
      const firstInput = { cart, recordUuid: cart.items[0].recordUuid, quantity: 3 };
      const secondInput = { cart, recordUuid: 'another-record', quantity: 1 };
      let notifications = 0;
      const unsubscribe = controller.subscribe(() => notifications++);
      const firstStarted = nextStart();
      const first = controller.enqueue(firstInput, submit);

      await firstStarted;
      const secondStarted = nextStart();
      const second = controller.enqueue(secondInput, submit);
      const duplicate = controller.enqueue(firstInput, submit);

      assert.equal(duplicate, first);
      assert.deepEqual([...controller.pending.keys()], [firstInput.recordUuid, secondInput.recordUuid]);
      assert.equal(controller.pending.has('unrelated-record'), false);
      assert.deepEqual(calls, [firstInput.recordUuid], 'second record waits for the exclusive action');
      confirmations.shift()!();
      assert.equal(await first, true);
      await secondStarted;
      assert.equal(controller.pending.has(firstInput.recordUuid), false);
      assert.equal(controller.pending.has(secondInput.recordUuid), true);
      assert.deepEqual(calls, [firstInput.recordUuid, secondInput.recordUuid]);
      confirmations.shift()!();
      assert.equal(await second, true);
      assert.equal(controller.pending.size, 0);
      assert.equal(notifications, 4, 'both presentations receive each start and completion');
      assert.equal(f.reads(), 1, 'the queue does not reload the cart');
      unsubscribe();
    } finally {
      await started.dispose();
    }
  },
);

test(
  'a failed record command releases its pending state and does not discard the next record',
  { timeout: 5000 },
  async () => {
    const f = setup();
    const started = await startRoutingApplication(f.factory, {}, new ServerBridge('/cart'));

    try {
      const runtime = widgetRuntime(started.app);
      const controller = runtime.getController(CartQuantityControllerInterface);
      const cart = runtime.getLoaderData(WidgetCartController)!;
      const calls: string[] = [];
      const submit = async (input: Parameters<typeof controller.enqueue>[0]) => {
        calls.push(input.recordUuid);
        if (calls.length === 1) throw new Error('Mutation failed');

        return true;
      };
      const first = controller.enqueue({ cart, recordUuid: 'failed-record', quantity: 1 }, submit);
      const second = controller.enqueue({ cart, recordUuid: 'next-record', quantity: 1 }, submit);

      assert.equal(await first, false);
      assert.equal(await second, true);
      assert.deepEqual(calls, ['failed-record', 'next-record']);
      assert.equal(controller.pending.size, 0);
    } finally {
      await started.dispose();
    }
  },
);
