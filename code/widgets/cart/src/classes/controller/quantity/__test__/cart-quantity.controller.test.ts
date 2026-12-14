import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type BindingRegistryInterface, SessionRuntimeStateInterface, UseBindings } from '@sellgar/app';
import { Application, type ApplicationConfiguratorInterface, Module, Route, Router } from '@sellgar/app/next';

import { AuthenticationRequiredServiceInterface } from '@feature/authentication-required';

import { CartCommandsFeature } from '../../../../cart-commands.feature';
import { CartWidgetServiceInterface } from '../../../../cart-service.interface';
import { CartQuantityControllerInterface } from '../cart-quantity-controller.interface';
import type { CartQuantityInput } from '../input/cart-quantity.input';

@Module({ view: () => null })
class TestModule {}

const recordUuid = '00000000-0000-4000-8000-000000000001';

const createApplication = (
  setQuantity: CartWidgetServiceInterface['setQuantity'],
  current: () => boolean = () => true,
  open: () => void = () => {},
) => {
  class CartServiceBindings {
    register(registry: BindingRegistryInterface) {
      registry.bind(CartWidgetServiceInterface).toConstantValue({ setQuantity });
      registry.bind(AuthenticationRequiredServiceInterface).toConstantValue({ open });
    }
  }

  @UseBindings(CartServiceBindings)
  class TestApplication extends Application {
    protected configure(config: ApplicationConfiguratorInterface) {
      config.router(new Router({ routes: [new Route({ load: async () => ({ TestModule }) })] }));
      config.features([CartCommandsFeature]);
    }

    change(input: CartQuantityInput) {
      const session = this.getDependency(SessionRuntimeStateInterface);

      if (current()) session.setAuthenticated();
      else session.setAnonymous();

      return this.getFeaturesRuntime().action(CartQuantityControllerInterface, input);
    }

    get operation() {
      return this.getFeaturesRuntime().getActionState(CartQuantityControllerInterface);
    }
  }

  return new TestApplication({
    routerBridge: { runtimeRetention: 'release', initialize() {}, commit() {}, back() {}, dispose() {} },
  });
};

test('Cart consumers share one framework action, processing and duplicate protection', async () => {
  let complete!: () => void;
  let received: unknown[] = [];
  const app = createApplication(async (...args) => {
    received = args;
    await new Promise<void>((resolve) => {
      complete = resolve;
    });
  });

  try {
    app.compose();
    await app.initialize();
    const changing = app.change({ recordUuid, quantity: 3 });

    assert.equal(app.operation.inProcess, true);
    await new Promise(setImmediate);
    assert.deepEqual(received.slice(0, 2), [recordUuid, 3]);
    assert.ok(received[2] instanceof AbortSignal);
    await assert.rejects(app.change({ recordUuid, quantity: 4 }), /уже выполняется/);
    complete();
    assert.equal(await changing, true);
    assert.equal(app.operation.inProcess, false);
    assert.equal(app.operation.data, true);
  } finally {
    await app.dispose();
  }
});

test('Cart action keeps failure in framework action state and remains usable for a retry', async () => {
  const failure = new Error('unavailable');
  let fail = true;
  const app = createApplication(async () => {
    if (fail) throw failure;
  });

  try {
    app.compose();
    await app.initialize();
    assert.equal(await app.change({ recordUuid, quantity: 1 }), undefined);
    assert.equal(app.operation.inProcess, false);
    assert.equal(app.operation.error, failure);
    assert.equal(app.operation.data, undefined);
    assert.equal(app.lifecycle.phase, 'ready');
    fail = false;
    assert.equal(await app.change({ recordUuid, quantity: 1 }), true);
    assert.equal(app.operation.error, undefined);
  } finally {
    await app.dispose();
  }
});

test('application disposal cancels the framework signal passed to the Cart service', async () => {
  let signal: AbortSignal | undefined;
  const app = createApplication(async (_recordUuid, _quantity, operationSignal) => {
    signal = operationSignal;
    await new Promise<void>((_resolve, reject) => {
      operationSignal!.addEventListener('abort', () => reject(operationSignal!.reason), { once: true });
    });
  });

  app.compose();
  await app.initialize();
  const changing = app.change({ recordUuid, quantity: 1 });

  await new Promise(setImmediate);
  assert.ok(signal);
  await app.dispose();
  assert.equal(signal.aborted, true);
  assert.equal(await changing, undefined);
  assert.equal(app.lifecycle.phase, 'disposed');
});

test('unauthenticated Cart action opens the authentication process without reaching Cart', async () => {
  let calls = 0;
  let opened = 0;
  const app = createApplication(
    async () => {
      calls++;
    },
    () => false,
    () => {
      opened++;
    },
  );

  try {
    app.compose();
    await app.initialize();
    assert.equal(await app.change({ recordUuid, quantity: 1 }), undefined);
    assert.equal(calls, 0);
    assert.equal(opened, 1);
    assert.equal(app.operation.error, undefined);
    assert.equal(app.operation.inProcess, false);
  } finally {
    await app.dispose();
  }
});

test('Cart action checks current session again after logout', async () => {
  let current = true;
  let calls = 0;
  let opened = 0;
  const app = createApplication(
    async () => {
      calls++;
    },
    () => current,
    () => {
      opened++;
    },
  );

  try {
    app.compose();
    await app.initialize();
    assert.equal(await app.change({ recordUuid, quantity: 1 }), true);
    current = false;
    assert.equal(await app.change({ recordUuid, quantity: 2 }), undefined);
    assert.equal(calls, 1);
    assert.equal(opened, 1);
    assert.equal(app.operation.error, undefined);
  } finally {
    await app.dispose();
  }
});
