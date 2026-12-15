import { CartEntity, CartItemEntity } from '@library/domain';

export const uuid = '00000000-0000-4000-8000-000000000001';
export const other = '00000000-0000-4000-8000-000000000002';
export const createCart = (quantity = 1, version = '1', cartUuid = uuid) =>
  Object.assign(new CartEntity(), {
    uuid: cartUuid,
    version,
    shop: { uuid, name: 'Shop' },
    currencyCode: 'RUB',
    itemsTotal: quantity ? `${quantity}.00` : '0.00',
    items: quantity
      ? [
          Object.assign(new CartItemEntity(), {
            recordUuid: uuid,
            version,
            quantity,
            offerUuid: uuid,
            productUuid: uuid,
            variantUuid: uuid,
            productName: 'Product',
            variantName: 'Variant',
            article: 'TEST',
            clarifications: [],
            imageUuid: null,
            imageUrl: null,
            availableQuantity: 10,
            price: null,
            subtotal: `${quantity}.00`,
            reasons: [],
            message: null,
            canCheckout: true,
            canOpenProduct: true,
            canIncrease: true,
            canDecrease: true,
            canRemove: true,
          }),
        ]
      : [],
  });
