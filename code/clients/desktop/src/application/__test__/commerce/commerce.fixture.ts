import type { NotificationServiceInterface, RevalidateServiceInterface } from '@sellgar/app';
import type { NavigateServiceInterface } from '@sellgar/app';

import type { CartServiceInterface } from '@library/domain';
import { CartEntity, CartItemEntity, OrderEntity, type OrderServiceInterface } from '@library/domain';

import { createTestRuntimeContext } from '../../../../../../library/sellgar.app.ui/core/runtime/context/runtime-context/__test__/runtime-context.fixture';

export const uuid = '00000000-0000-4000-8000-000000000001';
export const externalUuid = '7K3M-9R2D';
export const other = '00000000-0000-4000-8000-000000000002';
export const token = 'a'.repeat(43);
export const signal = () => new AbortController().signal;
export const order = (status = 'draft'): OrderEntity =>
  Object.assign(new OrderEntity(), {
    externalUuid,
    version: '1',
    status,
    snapshotVersion: 1,
    snapshot: {
      shop: { uuid, name: 'Магазин' },
      currencyCode: 'RUB',
      itemsTotal: '199.00',
      items: [
        {
          recordUuid: uuid,
          offerUuid: uuid,
          productUuid: uuid,
          variantUuid: uuid,
          productName: 'Тарелка',
          variantName: 'Белая',
          article: null,
          clarifications: [],
          imageUuid: null,
          quantity: 1,
          unitPrice: { uuid, value: '199.00', currencyCode: 'RUB' },
          subtotal: '199.00',
        },
      ],
    },
    management: {
      items: [
        {
          recordUuid: uuid,
          quantity: 1,
          subtotal: '199.00',
          cancelledQuantity: 0,
          fulfilledQuantity: 0,
          returnedQuantity: 0,
          restockedQuantity: 0,
        },
      ],
      currentTotal: '199.00',
      paidAmount: '0.00',
      refundedAmount: '0.00',
      refundPendingAmount: '0.00',
      refundDueAmount: '0.00',
      inProcess: false,
    },
    paymentUuid: null,
    paymentProvider: null,
    paymentDueAt: ['draft', 'confirming', 'rejecting', 'rejected'].includes(status) ? null : '2026-11-29T10:00:00Z',
    failureCode: null,
    createdAt: '2026-11-28T10:00:00Z',
    updatedAt: '2026-11-28T10:00:00Z',
  });
export const orders = (): OrderServiceInterface => ({
  createDraft: async () => order(),
  get: async () => order(),
  confirm: async () => ({ order: order('ready'), accessToken: token }),
  pay: async () => order('processing'),
  cancel: async () => order('ready'),
  cancelLinked: async () => order('ready'),
  getLinked: async () => order('ready'),
  payLinked: async () => order('processing'),
});
export const navigation = (): Pick<NavigateServiceInterface, 'to'> => ({
  to: async () => undefined,
});
export const notifications: NotificationServiceInterface = { show: () => ({ id: 'test', close: () => undefined }) };
export const item = (recordUuid: string, quantity = 1, version = '1', canCheckout = true): CartItemEntity =>
  Object.assign(new CartItemEntity(), { recordUuid, quantity, version, canCheckout });
export const carts = (items: CartItemEntity[]): CartServiceInterface => ({
  get: async () =>
    Object.assign(new CartEntity(), {
      uuid,
      version: '1',
      shop: { uuid, name: 'Shop' },
      currencyCode: 'RUB',
      itemsTotal: '0.00',
      items,
    }),
  subscribe: () => async () => undefined,
  changeQuantity: async () => undefined,
});

export const revalidation: RevalidateServiceInterface = { revalidate: async () => {} };

export const context = createTestRuntimeContext;
