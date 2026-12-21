import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { DeliveryMethodCode } from '@library/domain';

import { createSchema } from '../../../../../../modules/checkout/src/view/confirmation-form/form.schema';

const methods = [
  { methodCode: DeliveryMethodCode.Pickup, name: 'Самовывоз' },
  { methodCode: DeliveryMethodCode.Courier, name: 'Курьерская доставка' },
];
const points = [{ uuid: 'point-1', name: 'Пункт 1', address: 'Тестовый адрес', instructions: null }];
const input = {
  email: 'buyer@example.org',
  phone: '79991234567',
  receivingMethod: '',
  pickupPoint: '',
  deliveryAddress: '',
};

test('receiving requires a method offered by the shop', async () => {
  const schema = createSchema(methods, points);

  assert.equal(await schema.isValid(input), false);
  assert.equal(await schema.isValid({ ...input, receivingMethod: 'shipping' }), false);
  assert.equal(
    await createSchema([], []).isValid({ ...input, receivingMethod: 'courier', deliveryAddress: 'Адрес' }),
    false,
  );
  assert.equal(
    await createSchema([methods[0]], points).isValid({
      ...input,
      receivingMethod: 'courier',
      deliveryAddress: 'Адрес',
    }),
    false,
  );
});

test('pickup requires an available connected point and does not require courier address', async () => {
  const schema = createSchema(methods, points);
  const pickup = { ...input, receivingMethod: 'pickup' };

  assert.equal(await schema.isValid(pickup), false);
  assert.equal(await schema.isValid({ ...pickup, pickupPoint: 'other-shop-point' }), false);
  assert.equal(await schema.isValid({ ...pickup, pickupPoint: 'point-1' }), true);
});

test('courier requires a nonblank address and does not require pickup points', async () => {
  const schema = createSchema([methods[1]], []);
  const courier = { ...input, receivingMethod: 'courier' };

  assert.equal(await schema.isValid(courier), false);
  assert.equal(await schema.isValid({ ...courier, deliveryAddress: '   ' }), false);
  assert.equal(await schema.isValid({ ...courier, deliveryAddress: 'Тестовый адрес доставки' }), true);
});

test('switching the method validates only its destination; hidden stale values do not block it', async () => {
  const schema = createSchema(methods, points);
  const pickup = { ...input, receivingMethod: 'pickup', pickupPoint: 'point-1' };

  assert.equal(await schema.isValid(pickup), true);
  assert.equal(await schema.isValid({ ...pickup, receivingMethod: 'courier' }), false);
  assert.equal(await schema.isValid({ ...pickup, receivingMethod: 'courier', deliveryAddress: 'Адрес' }), true);
  assert.equal(
    await schema.isValid({ ...pickup, pickupPoint: 'old-point', receivingMethod: 'courier', deliveryAddress: 'Адрес' }),
    true,
  );
});
