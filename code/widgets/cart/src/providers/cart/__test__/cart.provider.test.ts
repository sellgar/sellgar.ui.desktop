import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CartEntity } from '@library/domain';

import { SessionRuntimeState } from '../../../../../../library/sellgar.app.ui/core/application/session/session-runtime-state';
import { CartApplicationState } from '../../../cart.state.ts';
import { CartStore } from '../../../classes/store/cart/cart.store.ts';
import { CartProvider } from '../cart.provider.ts';

const shopUuid = '00000000-0000-4000-8000-000000000001';
const cart = (version: string, shop = shopUuid) =>
  Object.assign(new CartEntity(), { uuid: shopUuid, shop: { uuid: shop, name: 'Shop' }, items: [], version });

test('provider applies socket snapshots directly, isolates sessions and shops, and only bootstraps on a new session', async () => {
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');

  Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });

  const state = new CartStore();
  const signal = new AbortController().signal;
  const handlers: ((cart: CartEntity) => void | Promise<void>)[] = [];
  const session = new SessionRuntimeState();

  session.setAuthenticated();
  let reads = 0;
  let disposals = 0;
  const provider = new CartProvider(
    {
      getSnapshot: state.getSnapshot,
      loadCart: async () => {
        reads++;
        state.load(cart('1'));
      },
      clearCart: () => state.clear(),
      dispose: () => {},
    } as unknown as ConstructorParameters<typeof CartProvider>[0],
    {
      subscribe: (handler) => {
        handlers.push(handler);

        return async () => {
          disposals++;
        };
      },
    },
    state,
    session,
  );
  let cleanup: (() => void | Promise<void>) | undefined;

  try {
    await provider.prepare({ signal, params: {}, props: {} });
    cleanup = provider.activate({ signal });
    await handlers[0]!(cart('2'));
    await handlers[0]!(cart('2')); // Projection updates can retain Cart.version.
    assert.equal(reads, 1);
    assert.equal(state.getSnapshot().cart?.version, '2');
    await handlers[0]!(cart('3', '00000000-0000-4000-8000-000000000002'));
    assert.equal(state.getSnapshot().cart?.version, '2');
    session.setAnonymous();
    assert.equal(state.getSnapshot().cart, null);
    session.setAuthenticated();
    await handlers[0]!(cart('9'));
    await handlers[1]!(cart('4'));
    assert.equal(state.getSnapshot().cart?.version, '4');
    assert.equal(reads, 2);
  } finally {
    await cleanup?.();
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  }
  assert.equal(disposals, 2);
});

test('anonymous startup does not query Cart or subscribe to private updates', async () => {
  const state = new CartStore();
  let reads = 0;
  const provider = new CartProvider(
    {
      getSnapshot: state.getSnapshot,
      clearCart: () => state.clear(),
      loadCart: async () => {
        reads++;
      },
      dispose() {},
    } as unknown as ConstructorParameters<typeof CartProvider>[0],
    {
      subscribe() {
        throw new Error('Anonymous visitor must not open private subscriptions');
      },
    },
    state,
    Object.assign(new SessionRuntimeState(), {}),
  );

  await provider.prepare({ signal: new AbortController().signal, params: {}, props: {} });
  assert.equal(reads, 0);
  assert.equal(state.getSnapshot().cart, null);
});

test('anonymous Cart state survives SSR serialization without a guest cart', () => {
  const store = new CartStore();
  const sessions = new SessionRuntimeState();

  sessions.setAnonymous();
  const state = new CartApplicationState(store, sessions);

  assert.equal(state.serialize(), null);
  state.hydrate(CartApplicationState.deserialize(null));
  assert.equal(state.getSnapshot().cart, null);
  sessions.setAuthenticated();
  const authenticated = new CartApplicationState(store, sessions);

  assert.throws(() => authenticated.serialize(), /must be prepared/);
});
