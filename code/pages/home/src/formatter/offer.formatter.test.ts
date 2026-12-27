import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createStoreOffer } from '../../../../library/domain/src/classes/store/data/gateway/__test__/store-offer.fixture.ts';
import { formatPrice, formatRecordPrice, getPriceDetails } from './offer.formatter.ts';

test('formats the starting offer price separately from exact record prices', () => {
  const offer = createStoreOffer();

  offer.priceRange!.min = '1000.00';
  offer.priceRange!.max = '3000.00';
  assert.equal(formatPrice(offer), 'от 1 000 руб.');
  assert.equal(formatRecordPrice(offer.records[0]), '1 500 руб.');
  offer.priceRange!.max = '1000.00';
  assert.equal(formatPrice(offer), '1 000 руб.');
  offer.records[0].currentPrice!.value = '0.00';
  assert.equal(formatRecordPrice(offer.records[0]), '0 руб.');
});

test('lists current prices with ordered clarifications without changing record order', () => {
  const offer = createStoreOffer();

  assert.deepEqual(getPriceDetails(offer), []);
  offer.priceRange!.min = '1000.00';
  offer.priceRange!.max = '1500.00';

  const [first, second] = offer.records;
  const unpriced = { ...second, uuid: 'unpriced', prices: [first.currentPrice!] };

  second.currentPrice = { ...first.currentPrice!, value: '1000.00' };
  offer.records.push(unpriced);

  assert.deepEqual(getPriceDetails(offer), [
    { id: second.uuid, label: 'BLUE-L', price: '1 000 руб.' },
    { id: first.uuid, label: 'S · Упаковка', price: '1 500 руб.' },
  ]);
  assert.deepEqual(
    offer.records.map((record) => record.uuid),
    [first.uuid, second.uuid, unpriced.uuid],
  );
  assert.deepEqual(
    first.clarifications.map((item) => item.position),
    [1, 0],
  );
});
