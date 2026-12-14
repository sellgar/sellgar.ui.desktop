import 'reflect-metadata';

import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import type { StoreServiceInterface } from '@library/domain';

import {
  createStoreOffer,
  offerUuid,
} from '../../../../../../../library/domain/src/classes/store/data/gateway/__test__/store-offer.fixture.ts';
import { CatalogController } from '../catalog.controller.ts';

afterEach(() => mock.restoreAll());
test('catalog controller forwards its input to the service and serializes nested domain instances for SSR', async () => {
  const abort = new AbortController();
  let received: unknown[] = [];
  const offer = createStoreOffer();
  const service: StoreServiceInterface = {
    getAll: async (...args) => {
      received = args;

      return { items: [offer], meta: { limit: 50, nextToken: null } };
    },
    findOfferByUuid: async (...args) => {
      received = args;

      return { offer, siblingOffers: [offer] };
    },
  };
  let query: Record<string, unknown> = {};
  const controller = new CatalogController(service, {current: () => query});
  const result = await controller.loader({ signal: abort.signal});

  assert.equal(result.products[0].uuid, offerUuid);
  assert.equal(Object.getPrototypeOf(result.products[0]), Object.prototype);
  assert.equal(Object.getPrototypeOf(result.products[0].records[0].inventory), Object.prototype);
  assert.deepEqual(received, [undefined, undefined, abort.signal]);
});
test('catalog controller propagates loading failures and cancellation to the framework', async () => {
  const abort = new AbortController();
  const service: StoreServiceInterface = {
    getAll: async () => {
      throw new Error('unavailable');
    },
    findOfferByUuid: async () => {
      throw new Error('unavailable');
    },
  };

  mock.method(console, 'error', () => {});
  let query: Record<string, unknown> = {};
  const controller = new CatalogController(service, {current: () => query});

  await assert.rejects(controller.loader({ signal: abort.signal}), {
    message: 'unavailable',
  });
  abort.abort();
  mock.method(service, 'getAll', async () => {
    throw abort.signal.reason;
  });
  await assert.rejects(controller.loader({ signal: abort.signal}), {
    name: 'AbortError',
  });
});

test('catalog validates brand codes from the URL and forwards them without filtering offers in UI', async () => {
  let received: unknown[] = [];
  const service: StoreServiceInterface = {
    getAll: async (...args) => {
      received = args;

      return { items: [], meta: { limit: 50, nextToken: null } };
    },
    findOfferByUuid: async () => {
      throw new Error('Unused');
    },
  };
  let query: Record<string, unknown> = {};
  const controller = new CatalogController(service, {current: () => query});
  const signal = new AbortController().signal;

  for (const brandCode of ['samsung', ['apple', 'samsung']]) {
    query = {brandCode};
    const result = await controller.loader({ signal });

    assert.deepEqual(received, [brandCode, undefined, signal]);
    assert.equal(result.brandFiltered, true);
  }
  for (const brandCode of ['', null, ['apple', ''], { code: 'apple' }]) {
    query = {brandCode};
    await assert.rejects(controller.loader({ signal }));
  }
});

test('catalog validates category UUIDs and passes combined filters to the service before loading', async () => {
  let received: unknown[] = [];
  const service: StoreServiceInterface = {
    getAll: async (...args) => {
      received = args;

      return { items: [], meta: { limit: 50, nextToken: null } };
    },
    findOfferByUuid: async () => {
      throw new Error('Unused');
    },
  };
  let query: Record<string, unknown> = {};
  const controller = new CatalogController(service, {current: () => query});
  const signal = new AbortController().signal;
  const first = 'f7959bed-68ee-4943-bc7d-31165e6c85a4';
  const second = 'dd0cdf36-6737-46fe-bb8f-f72a7ae824bd';

  for (const categoryUuid of [first, [first, second]]) {
    query = {categoryUuid, brandCode: 'nike'};
    const result = await controller.loader({signal});

    assert.deepEqual(received, ['nike', categoryUuid, signal]);
    assert.equal(result.categoryFiltered, true);
    assert.equal(result.brandFiltered, true);
  }
  const getAll = mock.method(service, 'getAll');

  for (const categoryUuid of ['', 'bad', null, [first, 'bad'], { uuid: first }]) {
    query = {categoryUuid};
    await assert.rejects(controller.loader({signal}));
  }
  assert.equal(getAll.mock.callCount(), 0);
});
