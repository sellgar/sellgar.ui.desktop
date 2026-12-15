import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ConflictException } from '@sellgar/app';

import type { CartEntity } from '@library/domain';

import type { CartGatewayInterface } from '../../data/gateway/cart-gateway.interface.ts';
import { CartService } from '../cart.service.ts';
import { createCart, other, uuid } from './cart.fixture.ts';

const fixture = () => {
  const listeners = new Set<(cart: CartEntity) => void | Promise<void>>();
  const calls: unknown[][] = [];
  const gateway: CartGatewayInterface = {
    get: async () => createCart(4, '4'),
    addItem: async (...args) => {
      calls.push(['add', ...args]);

      return { cartUuid: uuid, recordUuid: uuid, cartVersion: '2', quantity: 1 };
    },
    setItemQuantity: async (...args) => {
      calls.push(['set', ...args]);

      return { cartUuid: uuid, recordUuid: uuid, cartVersion: '2', quantity: 2 };
    },
    removeItem: async (...args) => {
      calls.push(['remove', ...args]);

      return { cartUuid: uuid, recordUuid: uuid, cartVersion: '2', quantity: 0 };
    },
  };
  const service = new CartService(gateway, {
    subscribe(changed) {
      listeners.add(changed);

      return async () => {
        listeners.delete(changed);
      };
    },
  });

  return {
    service,
    gateway,
    calls,
    listeners,
    emit: async (cart: CartEntity) => {
      for (const changed of listeners) await changed(cart);
    },
  };
};

test('quantity command waits for its snapshot, updates independent Cart instances and uses the confirmed item version next time', async () => {
  const f = fixture();
  const cart = createCart(1);
  const widget = createCart(1);
  const signal = new AbortController().signal;
  let completed = false;
  const changing = f.service.changeQuantity({ cart, recordUuid: uuid, quantity: 2 }, signal).then(() => {
    completed = true;
  });

  await new Promise(setImmediate);
  assert.equal(completed, false);
  await f.emit(createCart(9, '9', other));
  assert.equal(completed, false);
  await f.emit(createCart(1, '1'));
  assert.equal(completed, false);
  await f.emit(createCart(2, '2'));
  await changing;
  assert.equal(cart.items[0].quantity, 2);
  assert.equal(widget.items[0].quantity, 2);
  assert.equal(f.listeners.size, 0);
  const removing = f.service.changeQuantity({ cart, recordUuid: uuid, quantity: 0 }, signal);

  await f.emit(createCart(0, '3'));
  await removing;
  assert.deepEqual(f.calls[1], ['remove', uuid, '2', signal]);
  assert.equal(widget.items.length, 0);
});

test('a socket snapshot received before HTTP acknowledgement is retained; newer local state is never overwritten', async () => {
  const f = fixture();
  const cart = createCart(0);
  const newer = createCart(5, '5');

  f.gateway.addItem = async () => {
    await f.emit(createCart(1, '2'));
    await f.emit(createCart(0, '1'));

    return { cartUuid: uuid, recordUuid: uuid, cartVersion: '2', quantity: 1 };
  };
  await f.service.changeQuantity({ cart, recordUuid: uuid, quantity: 1 }, new AbortController().signal);
  assert.equal(cart.version, '2');
  assert.equal(newer.version, '5');
  assert.equal(newer.items[0].quantity, 5);
  assert.equal(f.listeners.size, 0);
});

test('cancellation releases the socket wait and prevents late updates from the command', async () => {
  const f = fixture();
  const cart = createCart(1);
  const controller = new AbortController();
  const changing = f.service.changeQuantity({ cart, recordUuid: uuid, quantity: 2 }, controller.signal);

  await new Promise(setImmediate);
  controller.abort();
  await assert.rejects(changing);
  assert.equal(f.listeners.size, 0);
  await f.emit(createCart(2, '2'));
  assert.equal(cart.items[0].quantity, 1);
});

test('conflict refreshes domain instances and preserves the original command failure', async () => {
  const f = fixture();
  const cart = createCart(1);
  const failure = new ConflictException('Version changed');

  f.gateway.setItemQuantity = async () => {
    throw failure;
  };
  await assert.rejects(
    f.service.changeQuantity({ cart, recordUuid: uuid, quantity: 2 }, new AbortController().signal),
    (error) => error === failure,
  );
  assert.equal(cart.version, '4');
  assert.equal(cart.items[0].quantity, 4);
  assert.equal(f.listeners.size, 0);
});
