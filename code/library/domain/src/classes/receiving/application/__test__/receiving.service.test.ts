import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DeliveryMethodCode } from '../../domain/delivery-method-code.enum';
import { ReceivingService } from '../receiving.service';

test('collects all pages independently for methods and points, preserving owner order', async () => {
  const calls: unknown[] = [];
  const service = new ReceivingService({
    methods: async (cursor, signal) => {
      calls.push(['methods', cursor, signal]);

      return {
        items: [{ methodCode: cursor ? DeliveryMethodCode.Courier : DeliveryMethodCode.Pickup, name: 'Способ' }],
        meta: { limit: 1, nextToken: cursor ? null : 'second' },
      };
    },
    pickupPoints: async () => ({ items: [], meta: { limit: 100, nextToken: null } }),
  });
  const signal = new AbortController().signal;

  assert.deepEqual(
    (await service.methods(signal)).map((item) => item.methodCode),
    [DeliveryMethodCode.Pickup, DeliveryMethodCode.Courier],
  );
  assert.deepEqual(calls, [
    ['methods', undefined, signal],
    ['methods', 'second', signal],
  ]);
  assert.deepEqual(await service.pickupPoints(signal), []);
});

test('propagates read errors and cancellation; stops a broken repeated cursor', async () => {
  const controller = new AbortController();
  let calls = 0;
  const service = new ReceivingService({
    methods: async () => {
      calls++;

      return { items: [], meta: { limit: 100, nextToken: 'same' } };
    },
    pickupPoints: async () => {
      throw new Error('Unavailable');
    },
  });

  await assert.rejects(service.methods(), /did not advance/);
  assert.equal(calls, 2);
  await assert.rejects(service.pickupPoints(), /Unavailable/);
  controller.abort();
  await assert.rejects(service.methods(controller.signal));
  assert.equal(calls, 2);
});
