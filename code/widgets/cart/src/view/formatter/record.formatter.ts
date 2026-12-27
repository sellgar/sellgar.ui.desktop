import type { StoreAccountingRecordEntity } from '@library/domain';

export const getClarifications = (record: StoreAccountingRecordEntity): string[] =>
  [...record.clarifications].sort((left, right) => left.position - right.position).map((item) => item.value);

export const getRecordPrice = (record: StoreAccountingRecordEntity): string => {
  const price = record.currentPrice;

  return price
    ? `${Number(price.value).toLocaleString('ru-RU')} ${price.currency?.value ?? price.currencyCode}`
    : 'Цена уточняется';
};
