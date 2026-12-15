import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { CartItemEntity } from '@library/domain';

import { selectedTotal } from '../selected-total';

test('selection sums server subtotals exactly, including large values, empty selection and unknown prices', () => {
  const items = (values: Array<string | null>) => values.map((subtotal) => ({ subtotal }) as CartItemEntity);

  assert.equal(selectedTotal(items(['30.30', '0.70'])), '31.00');
  assert.equal(selectedTotal(items(['123456789012345.67', '0.33'])), '123456789012346.00');
  assert.equal(selectedTotal([]), '0.00');
  assert.equal(selectedTotal(items([null])), null);
});
