import 'reflect-metadata';

import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import { instanceToPlain, plainToInstance } from 'class-transformer';

import { Collector } from '@sellgar/app';

import { StoreOfferEntity, StoreOfferResultEntity, type StoreServiceInterface } from '@library/domain';

import {
  createStoreOffer,
  offerUuid,
} from '../../../../../../../library/domain/src/classes/store/data/gateway/__test__/store-offer.fixture.ts';
import { ApplicationRouteQueryService } from '../../../../../../../library/sellgar.app.ui/core/router/service/route-query-service/application-route-query.service.ts';
import { CatalogController } from '../catalog.controller.ts';

const createQueryService = (read: () => Record<string, unknown>) => {
  const service = new ApplicationRouteQueryService();

  mock.method(service, 'current', read);

  return service;
};

const createPage = (nextToken: string | null = null) =>
  Object.assign(new StoreOfferResultEntity(), {
    items: [createStoreOffer()],
    meta: { limit: 50, nextToken },
  });

const createService = (getAll: StoreServiceInterface['getAll']): StoreServiceInterface => ({
  getAll,
  findOfferByUuid: async () => {
    throw new Error('Unused');
  },
});

afterEach(() => mock.restoreAll());

test('catalog reads its framework query slice and returns the domain collection without serialization', async () => {
  const signal = new AbortController().signal;
  const page = createPage();
  const getAll = mock.fn<StoreServiceInterface['getAll']>(async () => page);
  const controller = new CatalogController(
    createService(getAll),
    createQueryService(() => ({ unrelated: 'ignored' })),
    new Collector(),
  );
  const result = await controller.loader({ signal });

  assert.ok(Array.isArray(result));
  assert.equal(result[0], page.items[0]);
  assert.equal(result[0].uuid, offerUuid);
  assert.deepEqual(getAll.mock.calls[0].arguments, [
    { brandCode: undefined, categoryUuid: undefined, limit: 50, nextToken: undefined },
    signal,
  ]);
  assert.equal(controller.hasMore, false);
});

test('catalog propagates failures and cancellation without committing a cursor', async () => {
  const abort = new AbortController();
  const getAll = mock.fn<StoreServiceInterface['getAll']>(async () => {
    throw new Error('unavailable');
  });
  const controller = new CatalogController(
    createService(getAll),
    createQueryService(() => ({})),
    new Collector(),
  );

  await assert.rejects(controller.loader({ signal: abort.signal }), { message: 'unavailable' });
  abort.abort();
  getAll.mock.mockImplementation(async () => {
    throw abort.signal.reason;
  });
  await assert.rejects(controller.loader({ signal: abort.signal }), { name: 'AbortError' });
  assert.equal(controller.hasMore, true);
});

test('catalog validates scalar and repeated brand codes before requesting data', async () => {
  let query: Record<string, unknown> = {};
  const getAll = mock.fn<StoreServiceInterface['getAll']>(async () => createPage());
  const controller = new CatalogController(
    createService(getAll),
    createQueryService(() => query),
    new Collector(),
  );
  const signal = new AbortController().signal;

  for (const brandCode of ['samsung', ['apple', 'samsung']]) {
    query = { brandCode };
    const controller = new CatalogController(
      createService(getAll),
      createQueryService(() => query),
      new Collector(),
    );

    await controller.loader({ signal });
    assert.deepEqual(getAll.mock.calls.at(-1)!.arguments, [
      { brandCode, categoryUuid: undefined, limit: 50, nextToken: undefined },
      signal,
    ]);
  }
  const calls = getAll.mock.callCount();

  for (const brandCode of ['', ['apple', ''], { code: 'apple' }]) {
    query = { brandCode };
    await assert.rejects(controller.loader({ signal }));
  }
  assert.equal(getAll.mock.callCount(), calls);
});

test('catalog validates categories and passes combined filters through Input', async () => {
  let query: Record<string, unknown> = {};
  const getAll = mock.fn<StoreServiceInterface['getAll']>(async () => createPage());
  const controller = new CatalogController(
    createService(getAll),
    createQueryService(() => query),
    new Collector(),
  );
  const signal = new AbortController().signal;
  const first = 'f7959bed-68ee-4943-bc7d-31165e6c85a4';
  const second = 'dd0cdf36-6737-46fe-bb8f-f72a7ae824bd';

  for (const categoryUuid of [first, [first, second]]) {
    query = { categoryUuid, brandCode: 'nike' };
    const controller = new CatalogController(
      createService(getAll),
      createQueryService(() => query),
      new Collector(),
    );

    await controller.loader({ signal });
    assert.deepEqual(getAll.mock.calls.at(-1)!.arguments, [
      { brandCode: 'nike', categoryUuid, limit: 50, nextToken: undefined },
      signal,
    ]);
  }
  const calls = getAll.mock.callCount();

  for (const categoryUuid of ['', 'bad', [first, 'bad'], { uuid: first }]) {
    query = { categoryUuid };
    await assert.rejects(controller.loader({ signal }));
  }
  assert.equal(getAll.mock.callCount(), calls);
});

test('collector appends offers in source order and stops at the final cursor', async () => {
  const first = createPage('next.cursor');
  const second = createPage();
  const another = plainToInstance(StoreOfferEntity, {
    ...instanceToPlain(createStoreOffer()),
    uuid: 'dd0cdf36-6737-46fe-bb8f-f72a7ae824bd',
  });

  second.items = [another];
  const pages = [first, second];
  const getAll = mock.fn<StoreServiceInterface['getAll']>(async () => pages.shift()!);
  const controller = new CatalogController(
    createService(getAll),
    createQueryService(() => ({})),
    new Collector(),
  );
  const signal = new AbortController().signal;

  await controller.loader({ signal });
  assert.equal(controller.hasMore, true);
  const result = await controller.loader({ signal });

  assert.deepEqual(
    result.map((item) => item.uuid),
    [offerUuid, another.uuid],
  );
  assert.equal(result[0], first.items[0]);
  assert.equal(result[1], another);
  assert.equal(getAll.mock.calls[1].arguments[0]!.nextToken, 'next.cursor');
  assert.equal(controller.hasMore, false);
  await controller.loader({ signal });
  assert.equal(getAll.mock.callCount(), 2);
});

test('a failed page retries the same cursor', async () => {
  const query: Record<string, unknown> = { brandCode: 'first' };
  const getAll = mock.fn<StoreServiceInterface['getAll']>(async () => createPage('next.cursor'));
  const controller = new CatalogController(
    createService(getAll),
    createQueryService(() => query),
    new Collector(),
  );
  const signal = new AbortController().signal;

  await controller.loader({ signal });
  getAll.mock.mockImplementationOnce(async () => {
    throw new Error('retry');
  });
  await assert.rejects(controller.loader({ signal }), /retry/);
  await controller.loader({ signal });
  assert.equal(getAll.mock.calls[1].arguments[0]!.nextToken, 'next.cursor');
  assert.equal(getAll.mock.calls[2].arguments[0]!.nextToken, 'next.cursor');
});
