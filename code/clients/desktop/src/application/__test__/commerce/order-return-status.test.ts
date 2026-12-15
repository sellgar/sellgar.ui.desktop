import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { OrderEntity } from '@library/domain';

import { orderStatus } from '../../../../../../modules/order/src/view/formatter/order-status.ts';
import { order } from './commerce.fixture.ts';

test('accepts return statuses from the API and displays them while refund is pending', async () => {
  for (const [status, label] of [
    ['partially_returned', 'Заказ частично возвращён'],
    ['returned', 'Заказ возвращён'],
  ]) {
    const entity = plainToInstance(OrderEntity, order(status));

    entity.management.refundPendingAmount = '199.00';
    await validateOrReject(entity);
    assert.equal(entity.status, status);
    assert.equal(orderStatus(entity.status), label);
  }
});
