import type { StoreAccountingRecordEntity } from '@library/domain';
import type { StoreOfferEntity } from '@library/domain';

export const formatPrice = (offer: StoreOfferEntity): string => {
  const range = offer.priceRange;

  if (!range) return 'Цена уточняется';

  const currency = range.currency?.value ?? range.currencyCode;

  return range.min === range.max ? formatMoney(range.min, currency) : `от ${formatMoney(range.min, currency)}`;
};

export const formatRecordPrice = (record: StoreAccountingRecordEntity): string => {
  const price = record.currentPrice;

  return price ? formatMoney(price.value, price.currency?.value ?? price.currencyCode) : 'Цена уточняется';
};

const formatAmount = (value: string): string => Number(value).toLocaleString('ru-RU');

const formatMoney = (value: string, currency: string): string => `${formatAmount(value)} ${currency}`;

export const getPreviewImage = (offer: StoreOfferEntity) => offer.variant.images.find((image) => image.imageUrl);

export const getInitials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

export const getClarifications = (record: StoreAccountingRecordEntity): string[] =>
  [...record.clarifications].sort((left, right) => left.position - right.position).map((item) => item.value);

export const getPriceDetails = (offer: StoreOfferEntity): Array<{ id: string; label: string; price: string }> => {
  const range = offer.priceRange;

  if (!range || range.min === range.max) return [];

  return [...offer.records]
    .filter((record) => record.currentPrice !== null)
    .sort(
      (left, right) => Number(left.currentPrice?.value) - Number(right.currentPrice?.value) || left.order - right.order,
    )
    .map((record) => ({
      id: record.uuid,
      label: getClarifications(record).join(' · ') || record.article,
      price: formatRecordPrice(record),
    }));
};
