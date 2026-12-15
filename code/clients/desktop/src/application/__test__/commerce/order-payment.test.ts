import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ConflictException } from '@sellgar/app';

import { OrderController } from '../../../../../../modules/order/src/classes/controller/order/order.controller';
import { context } from './commerce.fixture';
import { externalUuid, notifications, order, orders, revalidation, signal } from './commerce.fixture';

const args = (version: string) => ({
  ...context(),
  signal: signal(),
  params: { externalUuid },
  props: { searchParams: {} },
  payload: version,
});

test('payment uses the displayed version even when the browser restored an SSR snapshot without running the loader', async () => {
  const service = orders();
  let received: unknown;

  service.pay = async (code, input) => {
    assert.equal(code, externalUuid);
    received = input;

    return order('processing');
  };
  const controller = new OrderController(service, notifications, revalidation, { current: () => ({}) });

  await controller.action(args('7'));
  assert.equal((received as { expectedVersion: string }).expectedVersion, '7');
});

test('a changed invoice is reloaded without starting another payment; a new click uses the new version and command', async () => {
  const service = orders();
  const commands: Array<{ commandId: string; expectedVersion: string }> = [];
  const messages: string[] = [];
  let reloads = 0;

  service.pay = async (_code, input) => {
    commands.push(input);
    if (commands.length === 1) throw new ConflictException('Order version conflict');

    return order('processing');
  };
  const controller = new OrderController(
    service,
    {
      show: (message) => {
        messages.push(message.description as string);

        return { id: 'test', close: () => undefined };
      },
    },
    {
      revalidate: async () => {
        reloads++;
      },
    },
    { current: () => ({}) },
  );

  await assert.rejects(controller.action(args('7')));
  assert.equal(commands.length, 1);
  assert.equal(reloads, 1);
  assert.match(messages[0], /актуальный состав и сумму/);
  await controller.action(args('8'));
  assert.equal(commands.length, 2);
  assert.equal(commands[1].expectedVersion, '8');
  assert.notEqual(commands[0].commandId, commands[1].commandId);
});
