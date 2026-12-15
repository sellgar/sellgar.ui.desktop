import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { UserRequestServiceInterface } from '@sellgar/app';

import { OrderCancellationController } from '../../../../../../modules/order/src/classes/controller/cancellation/order-cancellation.controller';
import { context } from './commerce.fixture';
import { externalUuid, notifications, orders, revalidation, signal, token } from './commerce.fixture';

const requests = (confirmed: boolean): UserRequestServiceInterface => ({
  confirm: async () => confirmed,
  alert: async () => undefined,
  prompt: async () => null,
});
const args = (access?: string) => ({
  ...context(),
  signal: signal(),
  params: { externalUuid },
  props: { searchParams: access ? { access } : {} },
  payload: '7',
});

test('declining cancellation does not send a command or revalidate the order', async () => {
  const service = orders();
  let commands = 0;
  let reloads = 0;

  service.cancel = async () => {
    commands++;
    throw new Error('unexpected');
  };
  const controller = new OrderCancellationController(
    service,
    requests(false),
    notifications,
    {
      revalidate: async () => {
        reloads++;
      },
    },
    { current: () => ({}) },
  );

  await controller.action(args());
  assert.equal(commands, 0);
  assert.equal(reloads, 0);
});

test('owner cancellation keeps the operation ID across an uncertain response and sends the displayed version', async () => {
  const service = orders();
  const calls: Array<{ commandId: string; expectedVersion: string }> = [];

  service.cancel = async (code, input) => {
    assert.equal(code, externalUuid);
    calls.push(input);
    if (calls.length === 1) throw new Error('timeout');

    return service.get(code);
  };
  const controller = new OrderCancellationController(service, requests(true), notifications, revalidation, {
    current: () => ({}),
  });

  await assert.rejects(controller.action(args()));
  await controller.action(args());
  assert.deepEqual(calls[0], calls[1]);
  assert.equal(calls[1].expectedVersion, '7');
});

test('personal-link cancellation uses only the verified link contract and never falls back to the session', async () => {
  const service = orders();
  let linked = 0;

  service.cancel = async () => {
    throw new Error('unexpected owner command');
  };
  service.cancelLinked = async (link, input) => {
    linked++;
    assert.deepEqual(link, { externalUuid, accessToken: token });
    assert.equal(input.expectedVersion, '7');

    return service.get(externalUuid);
  };
  let access = token;
  const controller = new OrderCancellationController(service, requests(true), notifications, revalidation, {
    current: () => ({ access }),
  });

  await controller.action(args(token));
  assert.equal(linked, 1);
  access = 'invalid';
  await assert.rejects(controller.action(args('invalid')));
  assert.equal(linked, 1);
});
