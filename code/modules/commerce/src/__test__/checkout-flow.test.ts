import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { NotFoundException } from '@sellgar/app';

import type { ConfirmOrderInput, CreateOrderDraftInput } from '@library/domain';

import { CartController } from '../cart/classes/controller/cart/cart.controller';
import { CheckoutController } from '../checkout/classes/controller/checkout/checkout.controller';
import { OrderController } from '../order/classes/controller/order/order.controller';
import {
  carts,
  externalUuid,
  item,
  navigation,
  notifications,
  order,
  orders,
  other,
  revalidation,
  signal,
  token,
  uuid,
} from './commerce.fixture';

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
  nav.to = async (path) => {
    destinations.push(path);
  };
  const controller = new CartController(carts([first, second]), service, nav, notifications);
  const args = { signal: signal(), payload: { recordUuids: [uuid] } };

  await assert.rejects(controller.action(args));
  assert.deepEqual(destinations, []);
  await controller.action(args);
  assert.deepEqual(received[0], received[1]);
  assert.deepEqual(received[1].items, [{ recordUuid: uuid, quantity: 2, expectedItemVersion: '9' }]);
  assert.equal(destinations[0], `/checkout/${externalUuid}`);
  await controller.action({ signal: signal(), payload: { recordUuids: [other] } });
  assert.notEqual(received[1].commandId, received[2].commandId);
  assert.equal(first.quantity, 2);
  assert.equal(second.quantity, 3);
});

test('selection total sums server line subtotals without multiplying their quantities again', () => {
  const controller = new CartController(carts([]), orders(), navigation(), notifications);
  const first = Object.assign(item(uuid, 3), { subtotal: '30.30' });
  const second = Object.assign(item(other, 2), { subtotal: '0.70' });

  assert.equal(controller.getSelectionTotal([first, second]), '31.00');
  assert.equal(controller.getSelectionTotal([second]), '0.70');
  assert.equal(controller.getSelectionTotal([]), '0.00');
  assert.equal(controller.getSelectionTotal([Object.assign(first, { subtotal: '40.40', quantity: 4 })]), '40.40');
});

test('selection total preserves exact large amounts and does not treat an unknown subtotal as zero', () => {
  const controller = new CartController(carts([]), orders(), navigation(), notifications);
  const first = Object.assign(item(uuid), { subtotal: '123456789012345.67' });
  const second = Object.assign(item(other), { subtotal: '0.33' });

  assert.equal(controller.getSelectionTotal([first, second]), '123456789012346.00');
  assert.equal(controller.getSelectionTotal([first, Object.assign(second, { subtotal: null })]), null);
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

  nav.to = async (path) => {
    destination = path;
  };
  service.confirm = async (_uuid, input) => {
    inputs.push(input);
    if (inputs.length === 1) throw new Error('Timeout');

    return { order: order('ready'), accessToken: token };
  };
  const controller = new CheckoutController(service, nav, notifications);
  const args = {
    signal: signal(),
    params: { externalUuid },
    payload: { email: ' buyer@example.org ', phone: ' +7 (999) 123-45-67 ' },
  };

  await assert.rejects(controller.action(args));
  assert.equal(destination, '');
  await controller.action(args);
  assert.deepEqual(inputs[0], inputs[1]);
  assert.deepEqual(inputs[0], {
    commandId: inputs[0].commandId,
    email: 'buyer@example.org',
    phone: '+79991234567',
  });
  assert.equal(destination, `/orders/${externalUuid}?access=${token}`);
  const before = inputs.length;

  await assert.rejects(controller.action({ ...args, payload: { ...args.payload, email: 'wrong' } }));
  for (const phone of ['', '12345', 'not a phone'])
    await assert.rejects(controller.action({ ...args, payload: { ...args.payload, phone } }));
  assert.equal(inputs.length, before);
  await controller.action({ ...args, payload: { ...args.payload, phone: '+79991234568' } });
  assert.notEqual(inputs[1].commandId, inputs[2].commandId);
  const snapshot = await controller.loader({ signal: signal(), params: { externalUuid }, props: { searchParams: {} } });

  assert.equal(Object.getPrototypeOf(snapshot), Object.prototype);
  assert.equal(Object.getPrototypeOf(snapshot.snapshot.items[0]), Object.prototype);
});

test('linked order read and payment use the capability, not a browser-supplied owner; failed payment retry gets a new operation', async () => {
  const service = orders();
  const operations: Array<{ commandId: string; expectedVersion: string }> = [];
  let current = order('ready');
  let ownReads = 0;

  service.get = async () => {
    ownReads++;

    return current;
  };
  service.getLinked = async (input) => {
    assert.deepEqual(input, { externalUuid, accessToken: token });

    return current;
  };
  service.payLinked = async (input, command) => {
    assert.equal(input.accessToken, token);
    operations.push(command);
    if (operations.length === 1) throw new Error('Timeout');

    return order('processing');
  };
  const controller = new OrderController(service, notifications, revalidation),
    args = { signal: signal(), params: { externalUuid }, props: { searchParams: { access: token } }, payload: '1' };
  const page = await controller.loader(args);

  assert.equal(page.hasPersonalLink, true);
  assert.equal('accessToken' in page, false);
  await assert.rejects(controller.action(args));
  await controller.action(args);
  assert.deepEqual(operations[0], operations[1]);
  assert.equal(operations[0].expectedVersion, '1');
  current = { ...order('ready'), paymentUuid: other, version: '2' };
  await controller.loader(args);
  await controller.action({ ...args, payload: '2' });
  assert.notEqual(operations[1].commandId, operations[2].commandId);
  assert.equal(ownReads, 0);
});

test('404 is a missing order; transport failure propagates', async () => {
  const service = orders();

  service.get = async () => {
    throw new NotFoundException('missing');
  };
  const controller = new OrderController(service, notifications, revalidation);

  assert.deepEqual(
    await controller.loader({ signal: signal(), params: { externalUuid }, props: { searchParams: {} } }),
    {
      order: null,
      hasPersonalLink: false,
    },
  );
  service.get = async () => {
    throw new Error('Unavailable');
  };
  await assert.rejects(
    controller.loader({ signal: signal(), params: { externalUuid }, props: { searchParams: {} } }),
    /Unavailable/,
  );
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

test('order query rejects malformed or repeated access keys before any request', async () => {
  const service = orders();
  let calls = 0;

  service.get = service.getLinked = async () => {
    calls++;

    return order('ready');
  };
  const controller = new OrderController(service, notifications, revalidation);

  for (const access of ['', 'invalid', [token, token], null]) {
    const args = { signal: signal(), params: { externalUuid }, props: { searchParams: { access } }, payload: '1' };

    await assert.rejects(controller.loader(args));
    await assert.rejects(controller.action(args));
  }
  assert.equal(calls, 0);
});
