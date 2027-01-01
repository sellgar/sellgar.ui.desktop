import 'reflect-metadata';

import assert from 'node:assert/strict';
import { afterEach, mock, test } from 'node:test';

import {
  type RequestExecutionOptions,
  RequestExecutorInterface,
  type RequestInterceptorRegistration,
  type RequestOperation,
  type ResponseInterceptorRegistration,
} from '@sellgar/app';

import { OrderGateway } from '../../../../../../library/domain/src/classes/order/data/gateway/order.gateway';
import { Config } from '../../../../../../library/domain/src/infrastructure/config/config';
import { HttpClient } from '../../../../../../library/domain/src/infrastructure/http-client/http.client';
import { StorefrontConfigService } from '../../config/storefront-config.service';
import { StorefrontConfigState } from '../../config/storefront-config.state';
import { context, externalUuid, order, other, token, uuid } from './commerce.fixture';

class TestRequestExecutor extends RequestExecutorInterface {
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
    const execute = typeof optionsOrOperation === 'function' ? optionsOrOperation : operation;

    if (!execute) throw new Error('Missing operation');

    return execute({ ...context(), signal: new AbortController().signal });
  }
}

const imagePath = `images/${other}.webp`;
const createGateway = (cdnImagesUrl: string | undefined = 'https://cdn.example.test/images') =>
  new OrderGateway(
    new Config(
      'http://gateway.internal',
      'https://socket.example.test',
      'https://gateway.example.test/api/client',
      cdnImagesUrl,
    ),
    new HttpClient({ getUniqueId: () => 'browser-device' }, { server: false, headers: {} }),
    new TestRequestExecutor(),
  );
const snapshot = () => {
  const value = order();

  Object.assign(value.snapshot.items[0], {
    imagePath,
    imageSource: 's3',
    imageUuid: uuid,
    imageUrl: 'https://untrusted.example.test/replacement.jpg',
  });

  return value;
};

afterEach(() => mock.restoreAll());

test('all order responses prepare the frozen image path without catalog or cart requests', async () => {
  const gateway = createGateway();
  const requested: string[] = [];
  const command = { commandId: uuid, expectedVersion: '1' };
  const link = { externalUuid, accessToken: token };
  const source = snapshot();

  mock.method(globalThis, 'fetch', async (url: URL) => {
    requested.push(url.pathname);

    return Response.json(url.pathname.endsWith('/confirm') ? { order: source, accessToken: token } : source);
  });
  const results = [
    await gateway.createDraft({
      commandId: uuid,
      cartUuid: uuid,
      items: [{ recordUuid: uuid, quantity: 1, expectedItemVersion: '1' }],
    }),
    await gateway.get(externalUuid),
    (await gateway.confirm(externalUuid, { commandId: uuid, email: 'buyer@example.test', phone: '+79991234567' }))
      .order,
    await gateway.pay(externalUuid, command),
    await gateway.cancel(externalUuid, command),
    await gateway.getLinked(link),
    await gateway.payLinked(link, command),
    await gateway.cancelLinked(link, command),
  ];

  for (const result of results) {
    assert.equal(result.snapshot.items[0].imagePath, imagePath);
    assert.equal(result.snapshot.items[0].imageUrl, `https://cdn.example.test/files/${imagePath}`);
    assert.equal(
      JSON.parse(JSON.stringify(result)).snapshot.items[0].imageUrl,
      `https://cdn.example.test/files/${imagePath}`,
    );
  }
  assert.equal(source.snapshot.items[0].imageUrl, 'https://untrusted.example.test/replacement.jpg');
  assert.equal(requested.length, results.length);
  assert.ok(requested.every((path) => path.startsWith('/v1/orders') || path.startsWith('/v1/order-links')));
});

test('old snapshots and null paths remain without an image even when imageUuid or imageUrl exists', async () => {
  for (const path of [undefined, null]) {
    const source = snapshot();

    Object.assign(source.snapshot.items[0], { imagePath: path });
    const fetch = mock.method(globalThis, 'fetch', async () => Response.json(source));
    const result = await createGateway().get(externalUuid);

    assert.equal(result.snapshot.items[0].imagePath, null);
    assert.equal(result.snapshot.items[0].imageUrl, null);
    assert.equal(fetch.mock.callCount(), 1);
    mock.restoreAll();
  }
});

test('noncanonical image paths are rejected before image URL preparation', async () => {
  for (const path of [
    'https://untrusted.example.test/image.jpg',
    '//untrusted.example.test/image.jpg',
    '/images/../secret',
    `${imagePath}?v=1`,
    '',
    42,
  ]) {
    const source = snapshot();

    Object.assign(source.snapshot.items[0], { imagePath: path });
    mock.method(globalThis, 'fetch', async () => Response.json(source));
    await assert.rejects(createGateway().get(externalUuid));
    mock.restoreAll();
  }
});

test('explicit external snapshot locations are independent of the configured CDN', async () => {
  const source = snapshot();
  Object.assign(source.snapshot.items[0], {
    imageSource: 'external',
    imagePath: 'https://images.example.test/own.jpg',
  });
  mock.method(globalThis, 'fetch', async () => Response.json(source));
  assert.equal(
    (await createGateway().get(externalUuid)).snapshot.items[0].imageUrl,
    'https://images.example.test/own.jpg',
  );
});

test('snapshot image URLs use the public file endpoint when CDN is not configured', async () => {
  mock.method(globalThis, 'fetch', async () => Response.json(snapshot()));
  const config = new Config(
    'http://gateway.internal',
    'https://socket.example.test',
    'https://gateway.example.test/api/client',
  );
  const gateway = new OrderGateway(
    config,
    new HttpClient({ getUniqueId: () => 'browser-device' }, { server: false, headers: {} }),
    new TestRequestExecutor(),
  );

  assert.equal(
    (await gateway.get(externalUuid)).snapshot.items[0].imageUrl,
    `https://gateway.example.test/api/client/v1/files/content/${imagePath}`,
  );
});

test('SSR and browser host configurations resolve the same snapshot URL', () => {
  for (const cdnImagesUrl of ['https://cdn.example.test/images', undefined]) {
    const state = new StorefrontConfigState({
      clientGatewayUrl: 'https://gateway.example.test/api/client',
      socketGatewayUrl: 'https://socket.example.test',
      cdnImagesUrl,
    });
    const expected = cdnImagesUrl
      ? `https://cdn.example.test/files/${imagePath}`
      : `https://gateway.example.test/api/client/v1/files/content/${imagePath}`;

    for (const server of [true, false]) {
      const config = new StorefrontConfigService(state, { server } as ConstructorParameters<
        typeof StorefrontConfigService
      >[1]);

      assert.equal(config.getImageUrlByPath(imagePath, 's3'), expected);
    }
  }
});
