import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { ProductFieldEntity } from '@library/domain';

import { formatPropertyValue } from './property-value.formatter.ts';

const empty: ProductFieldEntity['values'][number] = {
  valueText: null,
  valueInteger: null,
  valueDecimal: null,
  valueBoolean: null,
  valueDate: null,
  valueOptionCode: null,
};

test('не теряет false и нулевые числовые значения', () => {
  assert.equal(formatPropertyValue('BOOLEAN', { ...empty, valueBoolean: false }), 'Нет');
  assert.equal(formatPropertyValue('BOOLEAN', { ...empty, valueBoolean: true }), 'Да');
  assert.equal(formatPropertyValue('INTEGER', { ...empty, valueInteger: '0' }), '0');
  assert.equal(formatPropertyValue('DECIMAL', { ...empty, valueDecimal: '0' }), '0');
});

test('форматирует разряды и сохраняет всю точность дробного значения', () => {
  const values = [
    ['6.1', '6,1'],
    ['48', '48'],
    ['71.6', '71,6'],
    ['1000', '1\u00a0000'],
    ['6.100', '6,100'],
    ['0.000000000001', '0,000000000001'],
    ['-12.34', '-12,34'],
    ['-0.125', '-0,125'],
    ['-1234.5678', '-1\u00a0234,5678'],
    [
      '12345678901234567890123456.123456789012',
      '12\u00a0345\u00a0678\u00a0901\u00a0234\u00a0567\u00a0890\u00a0123\u00a0456,123456789012',
    ],
  ];

  for (const [input, expected] of values) {
    assert.equal(formatPropertyValue('DECIMAL', { ...empty, valueDecimal: input }), expected);
  }

  assert.equal(formatPropertyValue('DECIMAL', empty), '');
});

test('форматирует целые числа без потери точности', () => {
  assert.equal(formatPropertyValue('INTEGER', { ...empty, valueInteger: '1000' }), '1\u00a0000');
  assert.equal(formatPropertyValue('INTEGER', { ...empty, valueInteger: '-1000000' }), '-1\u00a0000\u00a0000');
  assert.equal(
    formatPropertyValue('INTEGER', { ...empty, valueInteger: '9007199254740993' }),
    '9\u00a0007\u00a0199\u00a0254\u00a0740\u00a0993',
  );
});

test('сохраняет текст и отличает отсутствие значения от false', () => {
  assert.equal(formatPropertyValue('TEXT', { ...empty, valueText: '502.135.46' }), '502.135.46');
  assert.equal(formatPropertyValue('BOOLEAN', empty), '');
  assert.equal(formatPropertyValue('INTEGER', empty), '');
});

test('отображает дату без смещения из-за часового пояса', () => {
  assert.equal(formatPropertyValue('DATE', { ...empty, valueDate: '2026-10-16' }), '16.10.2026');
});
