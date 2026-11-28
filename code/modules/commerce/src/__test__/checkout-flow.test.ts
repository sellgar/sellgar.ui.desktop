import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setImmediate } from 'node:timers/promises';

import { NotFoundException } from '@sellgar/app';

import type { ConfirmOrderInput, CreateOrderDraftInput } from '@library/domain';

import { CartController } from '../cart/classes/controller/cart/cart.controller';
import { CheckoutController } from '../checkout/classes/controller/checkout/checkout.controller';
import { OrderController } from '../order/classes/controller/order/order.controller';
import { carts, item, navigation, notifications, order, orders, other, signal, token, uuid } from './commerce.fixture';

test('checkout selects whole current rows only; request retry preserves command ID, changed selection gets a new ID', async () => {
  const service = orders(),
    nav = navigation();
  const received: CreateOrderDraftInput[] = [],
    destinations: string[] = [];
  const first = item(uuid, 2, '9'),
    second = item(other, 3, '7');

  service.createDraft = async (input) => {
    received.push(input);
    if (received.length === 1) throw new Error('Transport unavailable');

    return order();
  };
  nav.go = (path) => {
    destinations.push(path);
  };
  const controller = new CartController(carts([first, second]), service, nav, notifications);
  const args = { signal: signal(), payload: { recordUuids: [uuid] } };

  await assert.rejects(controller.action(args));
  await controller.action(args);
  assert.deepEqual(received[0], received[1]);
  assert.deepEqual(received[1].items, [{ recordUuid: uuid, quantity: 2, expectedItemVersion: '9' }]);
  assert.equal(destinations[0], `/checkout/${uuid}`);
  await controller.action({ signal: signal(), payload: { recordUuids: [other] } });
  assert.notEqual(received[1].commandId, received[2].commandId);
  assert.equal(first.quantity, 2);
  assert.equal(second.quantity, 3);
});

test('empty, missing, unavailable rows and a busy cart cannot create a draft', async () => {
  const service = orders();
  let called = false;

  service.createDraft = async () => {
    called = true;

    return order();
  };
  const cart = carts([item(uuid, 1, '1', false)]);
  const controller = new CartController(cart, service, navigation(), notifications);

  for (const selected of [[], [uuid], [other]])
    await assert.rejects(controller.action({ signal: signal(), payload: { recordUuids: selected } }));
  cart.getSnapshot = () => ({ ...carts([item(uuid)]).getSnapshot(), busy: true });
  await assert.rejects(controller.action({ signal: signal(), payload: { recordUuids: [uuid] } }));
  assert.equal(called, false);
});

test('confirmation preserves contacts and operation on retry, then navigates to a personal order link', async () => {
  const service = orders(),
    nav = navigation();
  const inputs: ConfirmOrderInput[] = [];
  let destination = '';

  nav.go = (path) => {
    destination = path;
  };
  service.confirm = async (_uuid, input) => {
    inputs.push(input);
    if (inputs.length === 1) throw new Error('Timeout');

    return { order: order('confirming'), accessToken: token };
  };
  const controller = new CheckoutController(service, nav, notifications);
  const args = {
    signal: signal(),
    params: { uuid },
    payload: { email: ' buyer@example.org ', phone: ' +7 (999) 123-45-67 ' },
  };

  await assert.rejects(controller.action(args));
  await controller.action(args);
  assert.deepEqual(inputs[0], inputs[1]);
  assert.deepEqual(inputs[0], {
    commandId: inputs[0].commandId,
    email: 'buyer@example.org',
    phone: '+79991234567',
  });
  assert.equal(destination, `/orders/${uuid}#access=${token}`);
  const before = inputs.length;

  await assert.rejects(controller.action({ ...args, payload: { ...args.payload, email: 'wrong' } }));
  for (const phone of ['', '12345', 'not a phone'])
    await assert.rejects(controller.action({ ...args, payload: { ...args.payload, phone } }));
  assert.equal(inputs.length, before);
  await controller.action({ ...args, payload: { ...args.payload, phone: '+79991234568' } });
  assert.notEqual(inputs[1].commandId, inputs[2].commandId);
  const snapshot = await controller.loader({ signal: signal(), params: { uuid } });

  assert.equal(Object.getPrototypeOf(snapshot), Object.prototype);
  assert.equal(Object.getPrototypeOf(snapshot.snapshot.items[0]), Object.prototype);
});

test('linked order read and payment use the capability, not a browser-supplied owner; failed payment retry gets a new operation', async () => {
  const service = orders(),
    nav = navigation();
  const operations: string[] = [];
  let current = order('ready');
  let ownReads = 0;

  nav.getAccessToken = () => token;
  service.get = async () => {
    ownReads++;

    return current;
  };
  service.getLinked = async (input) => {
    assert.deepEqual(input, { orderUuid: uuid, accessToken: token });

    return current;
  };
  service.payLinked = async (input, command) => {
    assert.equal(input.accessToken, token);
    operations.push(command);
    if (operations.length === 1) throw new Error('Timeout');

    return order('processing');
  };
  const controller = new OrderController(service, nav, notifications),
    args = { signal: signal(), params: { uuid } };
  const page = await controller.loader(args);

  assert.equal(page.hasPersonalLink, true);
  assert.equal('accessToken' in page, false);
  await assert.rejects(controller.action(args));
  await controller.action(args);
  assert.equal(operations[0], operations[1]);
  current = { ...order('ready'), paymentUuid: other };
  await controller.loader(args);
  await controller.action(args);
  assert.notEqual(operations[1], operations[2]);
  assert.equal(ownReads, 0);
});

test('404 is a missing order; transport failure propagates, and missing personal links are not polled endlessly', async () => {
  const service = orders();

  service.get = async () => {
    throw new NotFoundException('missing');
  };
  const controller = new OrderController(service, navigation(), notifications);

  assert.deepEqual(await controller.loader({ signal: signal(), params: { uuid } }), {
    order: null,
    hasPersonalLink: false,
  });
  let updates = 0;
  const stop = controller.observe(async () => {
    updates++;
  });

  await new Promise((resolve) => setTimeout(resolve, 0));
  stop();
  assert.equal(updates, 1);
  service.get = async () => {
    throw new Error('Unavailable');
  };
  await assert.rejects(controller.loader({ signal: signal(), params: { uuid } }), /Unavailable/);
});

test('paid orders continue observing manager changes and refund processing, with cleanup', async (context) => {
  context.mock.timers.enable({ apis: ['setTimeout'] });
  const service = orders();
  let current = order('paid');
  let updates = 0;

  service.get = async () => current;
  const controller = new OrderController(service, navigation(), notifications);
  const args = { signal: signal(), params: { uuid } };

  await controller.loader(args);
  const stop = controller.observe(async () => {
    updates++;
    await controller.loader(args);
  });

  await setImmediate();
  assert.equal(updates, 1);

  current = {
    ...current,
    status: 'cancelled',
    management: { ...current.management, currentTotal: '0.00', refundPendingAmount: '199.00' },
  };
  context.mock.timers.tick(15000);
  await setImmediate();
  assert.equal(updates, 2);
  context.mock.timers.tick(3000);
  await setImmediate();
  assert.equal(updates, 3);
  stop();
  context.mock.timers.tick(30000);
  await setImmediate();
  assert.equal(updates, 3);
});

test('checkout notifications retain selection guidance but never display internal transport details', async () => {
  const descriptions: unknown[] = [];
  const messages = {
    show: (message: { description?: unknown }) => {
      descriptions.push(message.description);

      return { id: 'test', close: () => undefined };
    },
  };
  const service = orders();

  service.createDraft = async () => {
    throw new Error('Internal connection details');
  };
  const controller = new CartController(carts([item(uuid)]), service, navigation(), messages);

  await assert.rejects(controller.action({ signal: signal(), payload: { recordUuids: [] } }));
  assert.equal(descriptions[0], 'Выберите товары для оформления.');
  await assert.rejects(controller.action({ signal: signal(), payload: { recordUuids: [uuid] } }));
  assert.equal(descriptions[1], 'Проверьте выбранные товары и попробуйте ещё раз.');
});
