import 'reflect-metadata';

import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import { instanceToPlain } from 'class-transformer';

import {
  type RequestExecutionOptions,
  RequestExecutorInterface,
  type RequestInterceptorRegistration,
  type RequestOperation,
  type ResponseInterceptorRegistration,
} from '@sellgar/app';

import { Config } from '../../../../../infrastructure/config/config.ts';
import { HttpClient } from '../../../../../infrastructure/http-client/http.client.ts';
import { StoreOfferEntity } from '../../../domain/store-offer.entity.ts';
import { StoreOfferResultEntity } from '../../../domain/store-offer-result.entity.ts';
import { StoreGateway } from '../store.gateway.ts';
import { categories, createStoreOffer, offerUuid } from './store-offer.fixture.ts';

class TestRequestExecutor extends RequestExecutorInterface {
  readonly abort = new AbortController();

  scopes: Array<string | undefined> = [];

  get request(): RequestInterceptorRegistration {
    throw new Error('Unused interceptor registration');
  }

  get response(): ResponseInterceptorRegistration {
    throw new Error('Unused interceptor registration');
  }

  run<T>(operation: RequestOperation<T>): Promise<T>;

  run<T>(options: RequestExecutionOptions, operation: RequestOperation<T>): Promise<T>;

  run<T>(
    optionsOrOperation: RequestExecutionOptions | RequestOperation<T>,
    operation?: RequestOperation<T>,
  ): Promise<T> {
    if (typeof optionsOrOperation === 'function') return optionsOrOperation({ signal: this.abort.signal });

    this.scopes.push(optionsOrOperation.scope);
    if (!operation) throw new Error('Missing operation');

    return operation({ signal: this.abort.signal });
  }
}
const createGateway = () => {
  const executor = new TestRequestExecutor();

  return {
    executor,
    gateway: new StoreGateway(
      new Config('https://gateway.example.test', 'https://socket.example.test'),
      new HttpClient({ getUniqueId: () => 'browser-device' }, { server: false, headers: {} }),
      executor,
    ),
  };
};

afterEach(() => mock.restoreAll());
test('catalog returns validated domain entities and preserves identity, metadata and money strings', async () => {
  const offer = instanceToPlain(createStoreOffer());

  mock.method(globalThis, 'fetch', async () => Response.json({ items: [offer], meta: { limit: 50, nextToken: null } }));
  const { gateway, executor } = createGateway();
  const result = await gateway.getAll();

  assert.ok(result instanceof StoreOfferResultEntity);
  assert.ok(result.items[0] instanceof StoreOfferEntity);
  assert.equal(result.items[0].uuid, offerUuid);
  assert.equal(result.items[0].product.uuid, offer.productUuid);
  assert.equal(result.items[0].records[0].inventory.version, 2);
  assert.deepEqual(
    result.items[0].records.map((record) => record.order),
    [0, 1],
  );
  assert.equal(result.items[0].records[0].currentPrice?.value, '1500.00');
  assert.deepEqual(instanceToPlain(result.meta), { limit: 50, nextToken: null });
  assert.deepEqual(executor.scopes, ['store-offers:list']);
  assert.equal('failedToLoad' in result, false);
});
test('gateway rejects invalid UUIDs and nested records before they reach the service', async () => {
  const { gateway } = createGateway();
  const offer = instanceToPlain(createStoreOffer());

  mock.method(globalThis, 'fetch', async () =>
    Response.json({ items: [{ ...offer, uuid: 'bad-uuid' }], meta: { limit: 50, nextToken: null } }),
  );
  await assert.rejects(gateway.getAll());
  mock.method(globalThis, 'fetch', async () =>
    Response.json({
      items: [
        { ...offer, records: [{ ...offer.records[0], inventory: { ...offer.records[0].inventory, available: '12' } }] },
      ],
      meta: { limit: 50, nextToken: null },
    }),
  );
  await assert.rejects(gateway.getAll());
});
test('catalog forwards both cancellation sources through RequestExecutor and bypasses fetch cache', async () => {
  const { gateway, executor } = createGateway();
  const loader = new AbortController();
  let requested: unknown[] = [];

  mock.method(globalThis, 'fetch', async (...args: unknown[]) => {
    requested = args;

    return Response.json({ items: [], meta: { limit: 50, nextToken: null } });
  });
  await gateway.getAll({}, loader.signal);
  const init = requested[1] as RequestInit;

  assert.equal(String(requested[0]), 'https://gateway.example.test/v1/products');
  assert.equal(init.cache, 'no-store');
  const signal = init.signal!;

  loader.abort();
  assert.equal(signal.aborted, true);
  const secondLoader = new AbortController();

  await gateway.getAll({}, secondLoader.signal);
  const secondSignal = (requested[1] as RequestInit).signal!;

  executor.abort.abort();
  assert.equal(secondSignal.aborted, true);
});
test('catalog serializes brand codes as repeated URL parameters without changing codes', async () => {
  const { gateway } = createGateway();
  let requested = new URL('https://example.test');

  mock.method(globalThis, 'fetch', async (url: URL) => {
    requested = url;

    return Response.json({ items: [], meta: { limit: 50, nextToken: null } });
  });
  await gateway.getAll({ brandCode: ['brand & company', 'бренд/один'] });
  assert.deepEqual(requested.searchParams.getAll('brandCode'), ['brand & company', 'бренд/один']);
  assert.equal(requested.pathname, '/v1/products');
});
test('catalog serializes one or several categories together with brands', async () => {
  const { gateway } = createGateway();
  let requested = new URL('https://example.test');

  mock.method(globalThis, 'fetch', async (url: URL) => {
    requested = url;

    return Response.json({ items: [], meta: { limit: 50, nextToken: null } });
  });
  for (const categoryUuid of [categories[0].categoryUuid, categories.map((path) => path.categoryUuid)]) {
    await gateway.getAll({ brandCode: ['apple', 'samsung'], categoryUuid });
    assert.deepEqual(
      requested.searchParams.getAll('categoryUuid'),
      Array.isArray(categoryUuid) ? categoryUuid : [categoryUuid],
    );
    assert.deepEqual(requested.searchParams.getAll('brandCode'), ['apple', 'samsung']);
    assert.equal(requested.pathname, '/v1/products');
  }
});
test('offer lookup encodes the identifier and propagates HTTP 404 instead of inventing an empty entity', async () => {
  const { gateway, executor } = createGateway();
  let requested = '';

  mock.method(globalThis, 'fetch', async (url: URL) => {
    requested = String(url);

    return new Response(null, { status: 404 });
  });
  await assert.rejects(
    gateway.findOfferByUuid('missing/offer'),
    (error) => (error as { status: number }).status === 404,
  );
  assert.equal(requested, 'https://gateway.example.test/v1/offers/missing%2Foffer');
  assert.deepEqual(executor.scopes, ['store-offer:missing/offer']);
});
test('offer detail and siblings are validated, mapped and returned as domain instances', async () => {
  const { gateway } = createGateway();
  const offer = instanceToPlain(createStoreOffer());

  mock.method(globalThis, 'fetch', async () => Response.json({ offer, siblingOffers: [offer], categories }));
  const result = await gateway.findOfferByUuid(offerUuid);

  assert.deepEqual(instanceToPlain(result.categories), categories);
  assert.ok(result.offer instanceof StoreOfferEntity);
  assert.ok(result.siblingOffers[0] instanceof StoreOfferEntity);
  assert.deepEqual(
    result.offer.records[0].clarifications.map((x) => x.value),
    ['S', 'Упаковка'],
  );
});

test('offer category paths reject missing arrays, empty paths and invalid nested UUIDs', async () => {
  const { gateway } = createGateway();
  const offer = instanceToPlain(createStoreOffer());

  for (const paths of [
    undefined,
    [{ ...categories[0], items: [] }],
    [{ ...categories[0], items: [{ uuid: 'bad', name: 'Дом' }] }],
  ]) {
    mock.method(globalThis, 'fetch', async () => Response.json({ offer, siblingOffers: [offer], categories: paths }));
    await assert.rejects(gateway.findOfferByUuid(offerUuid));
  }
});

test('SSR requests use the internal gateway while image URLs use the public gateway', async () => {
  const offer = instanceToPlain(createStoreOffer());

  offer.variant.images = [
    {
      imageUuid: '50000000-0000-4000-8000-000000000001',
      fileName: 'image.jpg',
      source: 's3',
      path: 'images/image.jpg',
      order: 0,
    },
  ];

  mock.method(globalThis, 'fetch', async (url: URL) => {
    assert.equal(url.origin, 'http://gateway.internal');

    return Response.json({ items: [offer], meta: { limit: 50, nextToken: null } });
  });
  const gateway = new StoreGateway(
    new Config('http://gateway.internal', 'https://socket.public.test', 'https://gateway.public.test'),
    new HttpClient({ getUniqueId: () => 'browser-device' }, { server: false, headers: {} }),
    new TestRequestExecutor(),
  );
  const result = await gateway.getAll();

  assert.equal(
    result.items[0].variant.images[0].imageUrl,
    'https://gateway.public.test/v1/files/content/images/image.jpg',
  );
});

test('catalog carries the opaque continuation and rejects invalid page size before HTTP', async () => {
  let requested: URL | undefined;

  mock.method(globalThis, 'fetch', async (url) => {
    requested = new URL(String(url));

    return Response.json({ items: [], meta: { limit: 2, nextToken: 'next.cursor' } });
  });
  const { gateway } = createGateway();
  const page = await gateway.getAll({ limit: 2, nextToken: 'previous.cursor' });

  assert.equal(requested!.searchParams.get('limit'), '2');
  assert.equal(requested!.searchParams.get('nextToken'), 'previous.cursor');
  assert.equal(page.meta.nextToken, 'next.cursor');
  await assert.rejects(gateway.getAll({ limit: 101 }));
});
