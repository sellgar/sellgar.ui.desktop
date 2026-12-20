import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { HttpRequestInput } from '../../../../../../infrastructure/http-client/http-request.input';
import { ReceivingGateway } from '../receiving.gateway';

const uuid = '00000000-0000-4000-8000-000000000001';
const setup = (response: unknown, check: (url: URL, input: HttpRequestInput) => void = () => {}) =>
  new ReceivingGateway(
    { getGatewayUrl: () => 'http://gateway.test' } as never,
    {
      request: async (url: URL, input: HttpRequestInput) => {
        check(url, input);

        return response;
      },
    } as never,
    {
      run: (_options: unknown, operation: (context: { signal: AbortSignal }) => Promise<unknown>) =>
        operation({ signal: new AbortController().signal }),
    } as never,
  );

test('reads receiving lists using the current session, cursor and cancellation; strips internal fields', async () => {
  const controller = new AbortController();
  const gateway = setup(
    {
      items: [{ methodCode: 'pickup', name: 'В пункте выдачи', version: '1', uuid }],
      meta: { limit: 100, nextToken: null },
    },
    (url, input) => {
      assert.equal(url.pathname, '/v1/fulfillment/receiving-methods');
      assert.equal(url.searchParams.get('limit'), '100');
      assert.equal(url.searchParams.get('nextToken'), 'next+cursor');
      assert.equal(input.withSession, true);
      assert.equal(input.method, 'GET');
      controller.abort();
      assert.equal(input.signal?.aborted, true);
    },
  );
  const page = await gateway.methods('next+cursor', controller.signal);

  assert.deepEqual({ ...page.items[0] }, { methodCode: 'pickup', name: 'В пункте выдачи' });
});

test('preserves point address/instructions, rejects malformed records and distinguishes read failure from empty lists', async () => {
  const point = { uuid, name: 'Пункт', address: 'Улица, дом 1', instructions: null };
  const page = await setup({ items: [point], meta: { limit: 100, nextToken: null } }, (url) =>
    assert.equal(url.pathname, '/v1/fulfillment/pickup-points'),
  ).pickupPoints();

  assert.deepEqual({ ...page.items[0] }, point);
  for (const response of [
    { items: [{ ...point, address: 123 }], meta: { limit: 100, nextToken: null } },
    { items: [{ uuid, name: 'Пункт', address: 'Адрес' }], meta: { limit: 100, nextToken: null } },
    { items: [], meta: { limit: 100 } },
  ])
    await assert.rejects(setup(response).pickupPoints());
  assert.deepEqual((await setup({ items: [], meta: { limit: 100, nextToken: null } }).methods()).items, []);
});
