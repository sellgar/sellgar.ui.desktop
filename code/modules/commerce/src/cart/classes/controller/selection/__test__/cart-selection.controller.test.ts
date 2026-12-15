import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { RevalidateServiceInterface } from '@sellgar/app';

import { CartEntity, CartItemEntity } from '@library/domain';
import type { CartSnapshot, CartWidgetServiceInterface } from '@widget/cart';

import { CartSelectionController } from '../cart-selection.controller';
import { CartSelectionControllerInterface } from '../cart-selection-controller.interface';

const uuid = '00000000-0000-4000-8000-000000000001';
const other = '00000000-0000-4000-8000-000000000002';
const unavailable = '00000000-0000-4000-8000-000000000003';
const signal = () => new AbortController().signal;
const item = (recordUuid: string, subtotal: string | null, quantity = 1, canCheckout = true) =>
  Object.assign(new CartItemEntity(), { recordUuid, subtotal, quantity, canCheckout });

const setup = (items: CartItemEntity[]) => {
  let snapshot: CartSnapshot = {
    cart: Object.assign(new CartEntity(), { uuid, version: '1', items }),
    loaded: true,
    failedToLoad: false,
    busy: false,
    activeRecordUuid: null,
    pendingAction: null,
    error: null,
  };
  const carts: CartWidgetServiceInterface = {
    getCart: async (signal) => {
      signal.throwIfAborted();
      if (!snapshot.cart) throw new Error('Cart unavailable');

      return snapshot.cart;
    },
    getSnapshot: () => snapshot,
    subscribe: () => () => {},
    setQuantity: async () => assert.fail('Selection must not mutate Cart quantities'),
  };
  const revalidated: unknown[] = [];
  const revalidation: RevalidateServiceInterface = {
    revalidate: async (...args) => {
      revalidated.push(args);
      await controller.loader({ signal: signal() });
    },
  };
  const controller = new CartSelectionController(carts, revalidation);

  return {
    controller,
    revalidated,
    load: () => controller.loader({ signal: signal() }),
    update: (patch: Partial<CartSnapshot>) => {
      snapshot = { ...snapshot, ...patch };
    },
  };
};

test('loader prepares selection and exact server subtotals, excluding unavailable items', async () => {
  const fixture = setup([item(uuid, '30.30', 3), item(other, '0.70', 2), item(unavailable, '999.00', 1, false)]);
  const result = await fixture.load();

  assert.deepEqual(result.selectedRecordUuids, [uuid, other]);
  assert.equal(result.availableCount, 2);
  assert.equal(result.total, '31.00');
  assert.equal(Object.getPrototypeOf(result), Object.prototype);
  assert.equal(Object.getPrototypeOf(result.cart!.items[0]), Object.prototype);
  assert.doesNotThrow(() => JSON.stringify(result));
});

test('item and whole-selection actions revalidate the loader; subtotal follows updated quantities and prices', async () => {
  const fixture = setup([item(uuid, '30.30', 3), item(other, '0.70', 2)]);
  const operationSignal = signal();

  await fixture.controller.action({
    signal: operationSignal,
    payload: { target: 'item', recordUuid: uuid, selected: false },
  });
  assert.deepEqual(fixture.revalidated[0], [CartSelectionControllerInterface, { signal: operationSignal }]);
  assert.deepEqual((await fixture.load()).selectedRecordUuids, [other]);
  assert.equal((await fixture.load()).total, '0.70');
  fixture.update({
    cart: Object.assign(new CartEntity(), { uuid, items: [item(uuid, '40.40', 4), item(other, '1.40', 4)] }),
  });
  assert.equal((await fixture.load()).total, '1.40');
  await fixture.controller.action({ signal: signal(), payload: { target: 'all', selected: true } });
  assert.equal((await fixture.load()).total, '41.80');
  await fixture.controller.action({ signal: signal(), payload: { target: 'all', selected: false } });
  assert.equal((await fixture.load()).total, '0.00');
  assert.deepEqual((await fixture.load()).selectedRecordUuids, []);
});

test('removed and unavailable items leave the selection; switching carts clears the previous choice', async () => {
  const fixture = setup([item(uuid, '1.00'), item(other, '2.00')]);

  await fixture.controller.action({ signal: signal(), payload: { target: 'item', recordUuid: uuid, selected: false } });
  fixture.update({
    cart: Object.assign(new CartEntity(), { uuid, items: [item(uuid, '1.00'), item(other, null, 1, false)] }),
  });
  assert.deepEqual((await fixture.load()).selectedRecordUuids, []);
  assert.equal((await fixture.load()).availableCount, 1);
  fixture.update({ cart: Object.assign(new CartEntity(), { uuid, items: [] }) });
  assert.equal((await fixture.load()).total, '0.00');
  fixture.update({ cart: Object.assign(new CartEntity(), { uuid: other, items: [item(uuid, '1.00')] }) });
  assert.deepEqual((await fixture.load()).selectedRecordUuids, [uuid]);
  fixture.update({ cart: null, failedToLoad: true });
  await assert.rejects(fixture.load(), /Cart unavailable/);
});

test('loader preserves large decimal amounts and unknown subtotals; aborted selection cannot change the choice', async () => {
  const fixture = setup([item(uuid, '123456789012345.67'), item(other, '0.33')]);

  assert.equal((await fixture.load()).total, '123456789012346.00');
  fixture.update({ cart: Object.assign(new CartEntity(), { uuid, items: [item(uuid, null)] }) });
  assert.equal((await fixture.load()).total, null);
  const abort = new AbortController();

  abort.abort();
  await assert.rejects(
    fixture.controller.action({ signal: abort.signal, payload: { target: 'all', selected: false } }),
  );
  await assert.rejects(fixture.controller.loader({ signal: abort.signal }));
  assert.deepEqual((await fixture.load()).selectedRecordUuids, [uuid]);
  assert.equal(fixture.revalidated.length, 0);
});
