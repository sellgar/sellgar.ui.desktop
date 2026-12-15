import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import React from 'react';
import { renderToString } from 'react-dom/server';

import {
  type BindingRegistryInterface,
  Controller,
  type ControllerArgs,
  Feature,
  Inject,
  NavigateServiceInterface,
  RequestExecutorInterface,
  RevalidateServiceInterface,
  SessionRuntimeStateInterface,
  UseBindings,
  type WithPayload,
} from '@sellgar/app';
import {
  Application,
  type ApplicationConfiguratorInterface,
  Layout,
  type LayoutViewProps,
  Module,
  Route,
  Router,
  WidgetHost,
} from '@sellgar/app/next';

import { AuthenticationRequiredServiceInterface } from '@feature/authentication-required';
import { CartEntity, CartItemEntity, type CartServiceInterface } from '@library/domain';

import { attachTransferSession } from '../../../../library/sellgar.app.ui/core/runtime/transfer/transfer-context';
import { TransferSession } from '../../../../library/sellgar.app.ui/core/runtime/transfer/transfer-session';
import { WidgetRuntimeRegistry } from '../../../../library/sellgar.app.ui/core/widget/runtime/widget-runtime-registry';
import {
  ApplicationContext,
  ApplicationSnapshotContext,
} from '../../../../library/sellgar.app.ui/next/application/runtime/application-context';
import { CartSelectionController } from '../../../../modules/commerce/src/cart/classes/controller/selection/cart-selection.controller';
import { CartSelectionControllerInterface } from '../../../../modules/commerce/src/cart/classes/controller/selection/cart-selection-controller.interface';
import { CartSelectionProvider } from '../../../../modules/commerce/src/cart/providers/selection/cart-selection.provider';
import { CartApplicationState } from '../cart.state';
import { CartWidget } from '../cart.widget';
import { CartCommandsFeature } from '../cart-commands.feature';
import { CartPreloadProvider } from '../cart-preload.provider';
import { CartWidgetServiceInterface } from '../cart-service.interface';
import { CartQuantityControllerInterface } from '../classes/controller/quantity/cart-quantity-controller.interface';
import { CartChangesHubInterface } from '../classes/hub/cart-changes/cart-changes-hub.interface';
import { CartWidgetService } from '../classes/service/cart/cart.service';
import { CartStore } from '../classes/store/cart/cart.store';

const TestLayoutView: React.FC<LayoutViewProps> = (props) =>
  React.createElement(React.Fragment, null, React.createElement(WidgetHost, { token: CartWidget }), props.children);

@Layout({ view: TestLayoutView, providers: [CartPreloadProvider] })
class TestLayout {}

@Module({ view: () => null })
class TestModule {}

const uuid = '00000000-0000-4000-8000-000000000001';
const cart = (quantity: number, version = '1') =>
  Object.assign(new CartEntity(), {
    uuid,
    version,
    currencyCode: 'RUB',
    itemsTotal: '0.00',
    shop: { uuid, name: 'Shop' },
    items: quantity
      ? [
          Object.assign(new CartItemEntity(), {
            recordUuid: uuid,
            quantity,
            version,
            offerUuid: uuid,
            productUuid: uuid,
            variantUuid: uuid,
            productName: 'Product',
            variantName: 'Variant',
            article: 'TEST',
            clarifications: [],
            imageUuid: uuid,
            imageUrl: `http://localhost:4030/v1/files/${uuid}`,
            availableQuantity: 10,
            price: null,
            subtotal: null,
            reasons: [],
            message: null,
            canCheckout: true,
            canOpenProduct: true,
            canIncrease: true,
            canDecrease: true,
            canRemove: true,
          }),
        ]
      : [],
  });

abstract class TestRoute {}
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

const setup = (authenticated = true, cartPage = false) => {
  let pageLoaderStarted!: () => void;
  const pageLoading = new Promise<void>((resolve) => {
    pageLoaderStarted = resolve;
  });
  const state = new CartStore();
  let reads = 0;
  let subscriptions = 0;
  let hubDisposed = 0;
  let updated: ((cart: CartEntity) => void | Promise<void>) | undefined;
  let finishRead!: (value: CartEntity) => void;
  let failRead!: (error: Error) => void;
  let readStarted!: () => void;
  const reading = new Promise<void>((resolve) => {
    readStarted = resolve;
  });
  const domain: CartServiceInterface = {
    get: (signal) =>
      app.getDependency(RequestExecutorInterface).run({ signal }, ({ signal }) => {
        reads++;
        readStarted();

        return new Promise((resolve, reject) => {
          finishRead = resolve;
          failRead = reject;
          signal.addEventListener('abort', () => reject(signal.reason), { once: true });
        });
      }),
    addItem: async () => {
      await updated?.(cart(1, '2'));

      return { cartUuid: uuid, recordUuid: uuid, quantity: 1, cartVersion: '2' };
    },
    setItemQuantity: async (_record, input) => {
      await updated?.(cart(input.quantity, '3'));

      return { cartUuid: uuid, recordUuid: uuid, quantity: input.quantity, cartVersion: '3' };
    },
    removeItem: async () => {
      throw new Error('Unused');
    },
  };
  const service = new CartWidgetService(domain, state, {
    show: () => ({ id: 'test', close: () => undefined }),
  });

  @Controller()
  class PageSelectionController extends CartSelectionController {
    constructor(
      @Inject(CartWidgetServiceInterface) carts: CartWidgetServiceInterface,
      @Inject(RevalidateServiceInterface) revalidation: RevalidateServiceInterface,
    ) {
      super(carts, revalidation);
    }

    override loader(args: Parameters<CartSelectionControllerInterface['loader']>[0]) {
      const result = super.loader(args);

      pageLoaderStarted();

      return result;
    }
  }
  class CartPageBindings {
    register(registry: BindingRegistryInterface) {
      registry.bind(CartSelectionControllerInterface).to(PageSelectionController).inSingletonScope();
    }
  }
  @UseBindings(CartPageBindings)
  @Module({ view: () => null, providers: [CartSelectionProvider] })
  class CartPageModule {}

  class TestBindings {
    register(registry: BindingRegistryInterface) {
      registry.bind(AuthenticationRequiredServiceInterface).toConstantValue({ open() {} });
      registry.bind(CartApplicationState).toSelf().inSingletonScope();
      registry.bind(CartStore).toConstantValue(state);
      registry.bind(CartWidgetService).toConstantValue(service);
      registry.bind(CartWidgetServiceInterface).toService(CartWidgetService);
      registry.bind(CartChangesHubInterface).toConstantValue({
        subscribe: (handler) => {
          subscriptions++;
          updated = handler;

          return async () => {
            hubDisposed++;
          };
        },
      });
    }
  }

  @UseBindings(TestBindings)
  class TestApplication extends Application {
    protected configure(config: ApplicationConfiguratorInterface) {
      config.router(
        new Router({
          routes: [
            new Route({
              layouts: [TestLayout],
              routes: [
                new Route({
                  token: TestRoute,
                  load: async () => ({ TestModule: cartPage ? CartPageModule : TestModule }),
                }),
              ],
            }),
          ],
        }),
      );
      config.features([CartCommandsFeature, SessionFeature]);
      config.states([CartApplicationState]);
    }

    override compose(): void {
      super.compose();
      const session = this.getDependency(SessionRuntimeStateInterface);

      if (authenticated) session.setAuthenticated();
      else session.setAnonymous();
    }

    changeSession(authenticated: boolean) {
      return this.getFeaturesRuntime().action(SessionControllerInterface, authenticated);
    }

    get pageSelection() {
      return this.getRouterRuntime()
        .getBranchSnapshot()
        .routes.at(-1)!
        .getLoaderData<Awaited<ReturnType<CartSelectionControllerInterface['loader']>>>(
          CartSelectionControllerInterface,
        );
    }

    get cartRuntime() {
      return this.getDependency(WidgetRuntimeRegistry).get({
        ownerScope: this.rootRoute.getRouteScope(),
        token: CartWidget,
      });
    }

    get rootRoute() {
      return this.getRouterRuntime().getBranchSnapshot().routes[0]!;
    }

    get routeFailed() {
      return this.getRouterRuntime()
        .getBranchSnapshot()
        .routes.some((entry) => entry.getSnapshot().phase === 'failed');
    }

    changeQuantity(recordUuid: string, quantity: number) {
      return this.getFeaturesRuntime().action(CartQuantityControllerInterface, { recordUuid, quantity });
    }
  }

  const bridge = {
    runtimeRetention: 'release' as const,
    async initialize(context: { navigate: NavigateServiceInterface }) {
      await context.navigate.to(TestRoute);
    },
    commit() {},
    back() {},
    dispose() {},
  };
  const transfer = new TransferSession({ version: 1, entries: [] });
  const detach = attachTransferSession(bridge, transfer);
  const app = new TestApplication({ routerBridge: bridge });

  detach();

  return {
    app,
    transfer,
    service,
    state,
    reading,
    pageLoading,
    failRead: (error: Error) => failRead(error),
    finishRead: (value: CartEntity) => finishRead(value),
    getReads: () => reads,
    getSubscriptions: () => subscriptions,
    getDisposals: () => hubDisposed,
    update: (value: CartEntity) => updated?.(value),
  };
};

test('application preloads Cart once before ready, exposes shared state and commands, and retains subscriptions until shutdown', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });

  const runtime = setup();

  try {
    runtime.app.compose();
    const starting = Promise.all([runtime.app.initialize(), runtime.app.initialize()]);

    await runtime.reading;
    assert.equal(runtime.app.lifecycle.phase, 'initializing');
    runtime.finishRead(cart(0));
    await starting;
    assert.equal(runtime.app.lifecycle.phase, 'ready');
    assert.equal(runtime.app.cartRuntime?.getSnapshot().phase, 'ready');
    const html = renderToString(
      React.createElement(
        ApplicationContext.Provider,
        { value: runtime.app },
        React.createElement(
          ApplicationSnapshotContext.Provider,
          { value: { cart: runtime.app.getDependency(CartApplicationState).serialize() } },
          React.createElement(runtime.app.createView()),
        ),
      ),
    );

    assert.match(html, /aria-label="Корзина"/);
    assert.equal(runtime.getReads(), 1);
    assert.equal(runtime.getSubscriptions(), 1);
    const firstConsumer = runtime.app.getDependency(CartWidgetServiceInterface);
    const secondConsumer = runtime.app.getDependency(CartWidgetServiceInterface);

    assert.equal(firstConsumer, runtime.service);
    assert.equal(secondConsumer, firstConsumer);
    const quantities: number[] = [];
    const unsubscribe = secondConsumer.subscribe(() => {
      quantities.push(secondConsumer.getSnapshot().cart?.items[0]?.quantity ?? 0);
    });

    await runtime.app.changeQuantity(uuid, 1);
    assert.equal(secondConsumer.getSnapshot().cart?.items[0]?.quantity, 1);
    assert.ok(quantities.includes(1));
    unsubscribe();
    // Releasing a page's observation does not release the application widget.
    await runtime.update(cart(3, '3'));
    assert.equal(firstConsumer.getSnapshot().cart?.items[0]?.quantity, 3);
    await runtime.app.initialize();
    assert.equal(runtime.getReads(), 1);
    assert.equal(runtime.getSubscriptions(), 1);
    assert.deepEqual(runtime.getDisposals(), 0);
  } finally {
    await runtime.app.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
  assert.deepEqual(runtime.getDisposals(), 1);
});

test('SSR prepares the Cart before ready; the browser restores it without a GET and applications isolate state', async () => {
  const first = setup();
  const second = setup();
  const browser = setup();
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  try {
    first.app.compose();
    second.app.compose();
    const starting = Promise.all([first.app.initialize(), second.app.initialize()]);

    await Promise.all([first.reading, second.reading]);
    assert.equal(first.app.lifecycle.phase, 'initializing');
    first.finishRead(cart(2));
    second.finishRead(cart(0));
    await starting;
    assert.equal(first.getReads(), 1);
    assert.equal(first.getSubscriptions(), 0);
    assert.equal(second.getReads(), 1);
    assert.equal(second.getSubscriptions(), 0);
    assert.notEqual(first.service, second.service);
    assert.equal(second.service.getSnapshot().cart?.items.length, 0);
    const serialized = JSON.parse(JSON.stringify(first.app.getDependency(CartApplicationState).serialize()));

    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    browser.app.compose();
    browser.app.getDependency(CartApplicationState).hydrate(CartApplicationState.deserialize(serialized));
    await browser.app.initialize();
    assert.equal(browser.getReads(), 0);
    assert.equal(browser.getSubscriptions(), 1);
    assert.equal(browser.service.getSnapshot().cart?.items[0]?.quantity, 2);
    assert.equal(browser.service.getSnapshot().cart?.items[0]?.imageUrl, `http://localhost:4030/v1/files/${uuid}`);
  } finally {
    await Promise.all([first.app.dispose(), second.app.dispose(), browser.app.dispose()]);
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('failed Cart preparation fails the owning route and never activates socket subscriptions', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });

  const runtime = setup();

  try {
    runtime.app.compose();
    const starting = runtime.app.initialize();

    await runtime.reading;
    runtime.failRead(new Error('Cart bootstrap unavailable'));
    await starting;
    assert.equal(runtime.app.lifecycle.phase, 'ready');
    assert.ok(runtime.app.routeFailed);
    assert.equal(runtime.getSubscriptions(), 0);
    assert.equal(runtime.service.getSnapshot().loaded, false);
  } finally {
    await runtime.app.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('anonymous to authenticated prepares a fresh route-owned widget before completing the session transition', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
  const runtime = setup(false);

  try {
    runtime.app.compose();
    await runtime.app.initialize();
    runtime.transfer.completeRestore();
    const anonymousWidget = runtime.app.cartRuntime;

    assert.equal(anonymousWidget?.getSnapshot().phase, 'ready');
    assert.equal(runtime.getReads(), 0);
    assert.equal(runtime.getSubscriptions(), 0);
    let completed = false;
    const signingIn = runtime.app.changeSession(true).then(() => {
      completed = true;
    });

    await Promise.race([runtime.reading, signingIn]);
    assert.equal(completed, false);
    assert.equal(runtime.getReads(), 1);
    assert.equal(runtime.getSubscriptions(), 0);
    runtime.finishRead(cart(2));
    await signingIn;
    assert.equal(runtime.service.getSnapshot().cart?.items[0]?.quantity, 2);
    assert.equal(runtime.service.getSnapshot().failedToLoad, false);
    assert.equal(runtime.app.cartRuntime?.getSnapshot().phase, 'ready');
    assert.notEqual(runtime.app.cartRuntime, anonymousWidget);
    assert.equal(runtime.getSubscriptions(), 1);
    await runtime.app.changeQuantity(uuid, 1);
    assert.equal(runtime.service.getSnapshot().cart?.items[0]?.quantity, 1);
    await runtime.app.changeSession(false);
    assert.equal(runtime.service.getSnapshot().cart, null);
    assert.equal(runtime.getReads(), 1);
    assert.equal(runtime.getDisposals(), 1);
    await runtime.update(cart(9, '9'));
    assert.equal(runtime.service.getSnapshot().cart, null);
  } finally {
    await runtime.app.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('expiration during Cart preparation cancels the old read and finishes with an anonymous widget', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
  const runtime = setup(false);

  try {
    runtime.app.compose();
    await runtime.app.initialize();
    runtime.transfer.completeRestore();
    const signingIn = runtime.app.changeSession(true);

    await runtime.reading;
    runtime.app.getDependency(SessionRuntimeStateInterface).expire();
    await signingIn;
    runtime.finishRead(cart(9));
    await new Promise(setImmediate);
    assert.equal(runtime.app.getDependency(SessionRuntimeStateInterface).phase, 'anonymous');
    assert.equal(runtime.app.cartRuntime?.getSnapshot().phase, 'ready');
    assert.equal(runtime.service.getSnapshot().cart, null);
    assert.equal(runtime.service.getSnapshot().failedToLoad, false);
    assert.equal(runtime.getSubscriptions(), 0);
    assert.equal(runtime.getReads(), 1);
  } finally {
    await runtime.app.dispose();
    if (descriptor) Object.defineProperty(globalThis, 'window', descriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});

test('direct Cart module waits for the shared preload before committing its loader result', async () => {
  const runtime = setup(true, true);

  try {
    runtime.app.compose();
    let completed = false;
    const starting = runtime.app.initialize().then(() => {
      completed = true;
    });

    await Promise.all([runtime.reading, runtime.pageLoading]);
    assert.equal(completed, false);
    assert.equal(runtime.getReads(), 1);
    runtime.finishRead(cart(2));
    await starting;
    assert.equal(runtime.app.pageSelection.cart?.items[0]?.quantity, 2);
    assert.equal(runtime.getReads(), 1);
  } finally {
    await runtime.app.dispose();
  }
});
