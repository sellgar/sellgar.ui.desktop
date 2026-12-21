import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { NotFoundException } from '@sellgar/app';

import type { ConfirmOrderInput, CreateOrderDraftInput } from '@library/domain';
import { DeliveryMethodCode, type ReceivingMethodEntity } from '@library/domain';
import { CheckoutRoute, OrderRoute } from '@library/navigation';

import { CreateOrderController } from '../../../../../../modules/cart/src/classes/controller/create-order/create-order.controller';
import { CheckoutController } from '../../../../../../modules/checkout/src/classes/controller/checkout/checkout.controller';
import { OrderController } from '../../../../../../modules/order/src/classes/controller/order/order.controller';
import { context } from './commerce.fixture';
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
    destinations: unknown[] = [];
  const first = item(uuid, 2, '9'),
    second = item(other, 3, '7');

  service.createDraft = async (input) => {
    received.push(input);
    if (received.length === 1) throw new Error('Transport unavailable');

    return order();
  };
  nav.to = async (path, ...[options]) => {
    destinations.push({ path, options });
  };
  const controller = new CreateOrderController(service, nav);
  const cart = await carts([first, second]).get();
  const args = { ...context(), signal: signal(), payload: { cart, recordUuids: [uuid] } };

  await assert.rejects(controller.action(args));
  assert.deepEqual(destinations, []);
  await controller.action(args);
  assert.deepEqual(received[0], received[1]);
  assert.deepEqual(received[1].items, [{ recordUuid: uuid, quantity: 2, expectedItemVersion: '9' }]);
  assert.deepEqual(destinations[0], { path: CheckoutRoute, options: { params: { externalUuid } } });
  await controller.action({ ...context(), signal: signal(), payload: { cart, recordUuids: [other] } });
  assert.notEqual(received[1].commandId, received[2].commandId);
  assert.equal(first.quantity, 2);
  assert.equal(second.quantity, 3);
});

test('empty, missing and unavailable rows cannot create a draft', async () => {
  const service = orders();
  let called = false;

  service.createDraft = async () => {
    called = true;

    return order();
  };
  const cart = carts([item(uuid, 1, '1', false)]);
  const controller = new CreateOrderController(service, navigation());

  for (const selected of [[], [uuid], [other]])
    await assert.rejects(
      controller.action({ ...context(), signal: signal(), payload: { cart: await cart.get(), recordUuids: selected } }),
    );
  assert.equal(called, false);
});

test('confirmation preserves contacts and operation on retry, then navigates to a personal order link', async () => {
  const service = orders(),
    nav = navigation();
  const inputs: ConfirmOrderInput[] = [];
  let destination: unknown;

  nav.to = async (path, ...[options]) => {
    destination = { path, options };
  };
  service.confirm = async (_uuid, input) => {
    inputs.push(input);
    if (inputs.length === 1) throw new Error('Timeout');

    return { order: order('ready'), accessToken: token };
  };
  const controller = new CheckoutController(service, nav, notifications, {
    methods: async () => [],
    pickupPoints: async () => [],
  });
  const args = {
    ...context(),
    signal: signal(),
    params: { externalUuid },
    payload: { email: ' buyer@example.org ', phone: ' +7 (999) 123-45-67 ' },
  };

  await assert.rejects(controller.action(args));
  assert.equal(destination, undefined);
  await controller.action(args);
  assert.deepEqual(inputs[0], inputs[1]);
  assert.deepEqual(inputs[0], {
    commandId: inputs[0].commandId,
    email: 'buyer@example.org',
    phone: '+79991234567',
  });
  assert.deepEqual(destination, { path: OrderRoute, options: { params: { externalUuid }, query: { access: token } } });
  const before = inputs.length;

  await assert.rejects(controller.action({ ...args, payload: { ...args.payload, email: 'wrong' } }));
  for (const phone of ['', '12345', 'not a phone'])
    await assert.rejects(controller.action({ ...args, payload: { ...args.payload, phone } }));
  assert.equal(inputs.length, before);
  await controller.action({ ...args, payload: { ...args.payload, phone: '+79991234568' } });
  assert.notEqual(inputs[1].commandId, inputs[2].commandId);
  const snapshot = await controller.loader({ ...context(), signal: signal(), params: { externalUuid } });

  assert.equal(Object.getPrototypeOf(snapshot), Object.prototype);
  assert.equal(Object.getPrototypeOf(snapshot.order.snapshot.items[0]), Object.prototype);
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
  const controller = new OrderController(service, notifications, revalidation, { current: () => ({ access: token }) }),
    args = {
      ...context(),
      signal: signal(),
      params: { externalUuid },
      props: { searchParams: { access: token } },
      payload: '1',
    };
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
  const controller = new OrderController(service, notifications, revalidation, { current: () => ({}) });

  assert.deepEqual(await controller.loader({ ...context(), signal: signal(), params: { externalUuid } }), {
    order: null,
    hasPersonalLink: false,
  });
  service.get = async () => {
    throw new Error('Unavailable');
  };
  await assert.rejects(controller.loader({ ...context(), signal: signal(), params: { externalUuid } }), /Unavailable/);
});

test('checkout rejects an empty choice explicitly and preserves transport errors for the action state', async () => {
  const service = orders();
  const failure = new Error('Transport unavailable');

  service.createDraft = async () => {
    throw failure;
  };
  const controller = new CreateOrderController(service, navigation());
  const cart = await carts([item(uuid)]).get();

  await assert.rejects(
    controller.action({ ...context(), signal: signal(), payload: { cart, recordUuids: [] } }),
    /Выберите товары/,
  );
  await assert.rejects(
    controller.action({ ...context(), signal: signal(), payload: { cart, recordUuids: [uuid] } }),
    (error) => error === failure,
  );
});

test('order query rejects malformed or repeated access keys before any request', async () => {
  const service = orders();
  let calls = 0;

  service.get = service.getLinked = async () => {
    calls++;

    return order('ready');
  };
  let query: Record<string, unknown> = {};
  const controller = new OrderController(service, notifications, revalidation, { current: () => query });

  for (const access of ['', 'invalid', [token, token], null]) {
    query = { access };
    const args = { ...context(), signal: signal(), params: { externalUuid }, payload: '1' };

    await assert.rejects(controller.loader(args));
    await assert.rejects(controller.action(args));
  }
  assert.equal(calls, 0);
});

test('reordering selected rows keeps the same command, while changed item versions create a new command', async () => {
  const service = orders();
  const commands: CreateOrderDraftInput[] = [];

  service.createDraft = async (input) => {
    commands.push(input);

    return order();
  };
  const controller = new CreateOrderController(service, navigation());
  const cart = await carts([item(uuid, 1, '1'), item(other, 2, '2')]).get();
  const input = { ...context(), payload: { cart, recordUuids: [uuid, other] } };

  await controller.action(input);
  cart.items.reverse();
  await controller.action({ ...input, payload: { cart, recordUuids: [other, uuid] } });
  assert.equal(commands[0].commandId, commands[1].commandId);
  cart.items[0].version = '3';
  await controller.action(input);
  assert.notEqual(commands[1].commandId, commands[2].commandId);
});

test('a cancelled order creation cannot navigate even when the transport completes late', async () => {
  const service = orders();
  const cancellation = new AbortController();
  const nav = navigation();
  let navigated = false;

  nav.to = async () => {
    navigated = true;
  };
  service.createDraft = async () => {
    cancellation.abort();

    return order();
  };
  const controller = new CreateOrderController(service, nav);
  const cart = await carts([item(uuid)]).get();

  await controller.action({ ...context(), signal: cancellation.signal, payload: { cart, recordUuids: [uuid] } });
  assert.equal(navigated, false);
});

test('checkout displays shop methods and independent pickup points only while the order is a draft', async () => {
  const service = orders();
  const calls: string[] = [];
  const methods: ReceivingMethodEntity[] = [{ methodCode: DeliveryMethodCode.Pickup, name: 'Самовывоз' }];
  const pickupPoints = [{ uuid, name: 'Пункт', address: 'Улица, дом 1', instructions: 'Вход со двора' }];
  const controller = new CheckoutController(service, navigation(), notifications, {
    methods: async () => {
      calls.push('methods');

      return methods;
    },
    pickupPoints: async () => {
      calls.push('points');

      return pickupPoints;
    },
  });
  const args = { ...context(), signal: signal(), params: { externalUuid } };
  const page = await controller.loader(args);

  assert.deepEqual(page.methods, methods);
  assert.deepEqual(page.pickupPoints, pickupPoints);
  assert.equal(page.order.externalUuid, externalUuid);
  assert.equal(Object.getPrototypeOf(page.pickupPoints[0]), Object.prototype);
  service.get = async () => order('ready');
  const accepted = await controller.loader(args);

  assert.deepEqual(accepted.methods, []);
  assert.deepEqual(accepted.pickupPoints, []);
  assert.deepEqual(calls, ['methods', 'points']);
});

test('checkout does not disguise a receiving service failure as missing shop settings', async () => {
  const controller = new CheckoutController(orders(), navigation(), notifications, {
    methods: async () => {
      throw new Error('Fulfillment unavailable');
    },
    pickupPoints: async () => [],
  });

  await assert.rejects(
    controller.loader({ ...context(), signal: signal(), params: { externalUuid } }),
    /Fulfillment unavailable/,
  );
});

test('courier-only checkout needs no pickup points and does not request them', async () => {
  const methods = [{ methodCode: DeliveryMethodCode.Courier, name: 'Курьерская доставка' }];
  const controller = new CheckoutController(orders(), navigation(), notifications, {
    methods: async () => methods,
    pickupPoints: async () => {
      throw new Error('Pickup points must not be requested');
    },
  });
  const page = await controller.loader({ ...context(), signal: signal(), params: { externalUuid } });

  assert.deepEqual(page.methods, methods);
  assert.deepEqual(page.pickupPoints, []);
});

test('pickup without active points is not offered; courier remains available independently', async () => {
  const methods = [
    { methodCode: DeliveryMethodCode.Pickup, name: 'Самовывоз' },
    { methodCode: DeliveryMethodCode.Courier, name: 'Курьерская доставка' },
  ];
  const receiving = { methods: async () => methods, pickupPoints: async () => [] };
  const controller = new CheckoutController(orders(), navigation(), notifications, receiving);
  const args = { ...context(), signal: signal(), params: { externalUuid } };
  const page = await controller.loader(args);

  assert.deepEqual(page.methods, [methods[1]]);
  receiving.methods = async () => [methods[0]];
  assert.deepEqual((await controller.loader(args)).methods, []);
  receiving.methods = async () => [];
  assert.deepEqual((await controller.loader(args)).methods, []);
});
