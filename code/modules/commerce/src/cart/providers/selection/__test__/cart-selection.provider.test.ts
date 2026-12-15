import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { RevalidateServiceInterface } from '@sellgar/app';

import { CartEntity } from '@library/domain';
import type { CartSnapshot, CartWidgetServiceInterface } from '@widget/cart';

import { CartSelectionControllerInterface } from '../../../classes/controller/selection/cart-selection-controller.interface';
import { CartSelectionProvider } from '../cart-selection.provider';

test('Cart snapshots trigger loader revalidation, processing metadata does not; module cleanup removes the subscription', async () => {
  let snapshot: CartSnapshot = {
    cart: Object.assign(new CartEntity(), { uuid: 'cart', version: '1', items: [] }),
    loaded: true,
    failedToLoad: false,
    busy: false,
    pendingAction: null,
    activeRecordUuid: null,
    error: null,
  };
  const listeners = new Set<() => void>();
  const carts: CartWidgetServiceInterface = {
    getCart: async () => assert.fail('Subscription must not request Cart'),
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    setQuantity: async () => assert.fail('Loader synchronization must not mutate Cart'),
  };
  const calls: unknown[] = [];
  const revalidation: RevalidateServiceInterface = {
    revalidate: async (...args) => {
      calls.push(args);
    },
  };
  const provider = new CartSelectionProvider(carts, revalidation);
  const abort = new AbortController();
  const cleanup = provider.activate({ signal: abort.signal });
  const publish = (patch: Partial<CartSnapshot>) => {
    snapshot = { ...snapshot, ...patch };
    for (const listener of listeners) listener();
  };

  assert.deepEqual(calls, []);
  publish({ busy: true });
  publish({ busy: false, error: new Error('test') });
  assert.equal(calls.length, 0);
  publish({ cart: Object.assign(new CartEntity(), { uuid: 'cart', version: '2', items: [] }) });
  assert.deepEqual(calls, [[CartSelectionControllerInterface, { signal: abort.signal }]]);
  publish({ cart: null, failedToLoad: true });
  assert.equal(calls.length, 2);
  abort.abort();
  publish({ cart: Object.assign(new CartEntity(), { uuid: 'another', items: [] }) });
  assert.equal(calls.length, 2);
  cleanup();
  provider.dispose();
  assert.equal(listeners.size, 0);
  publish({ failedToLoad: false });
  assert.equal(calls.length, 2);
});
