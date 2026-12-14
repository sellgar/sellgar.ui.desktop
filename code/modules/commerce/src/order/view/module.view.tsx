'use client';

import cn from 'classnames';
import React from 'react';

import { NavLink, useLoaderData, useSubmit } from '@sellgar/app/next';
import { Button, Typography } from '@sellgar/kit';

import { CartRoute, CatalogRoute, CheckoutRoute } from '@library/navigation';

import { formatMoney } from '../../presentation/format-money';
import { OrderItems } from '../../presentation/order-items';
import { orderStatus } from '../../presentation/order-status';
import { OrderCancellationControllerInterface } from '../classes/controller/cancellation/order-cancellation-controller.interface';
import { OrderControllerInterface } from '../classes/controller/order/order-controller.interface';
import s from './default.module.css';
import { OrderFinances } from './order-finances';

export const ModuleView: React.FC = () => {
  const { order, hasPersonalLink } = useLoaderData(OrderControllerInterface);
  const submit = useSubmit(OrderControllerInterface);
  const cancel = useSubmit(OrderCancellationControllerInterface);
  const summaryClassName = cn(s.panel, s.summary);
  const hasFinances =
    order !== null &&
    (order.management.currentTotal !== order.snapshot.itemsTotal ||
      order.management.paidAmount !== '0.00' ||
      order.management.refundedAmount !== '0.00' ||
      order.management.refundPendingAmount !== '0.00' ||
      order.management.refundDueAmount !== '0.00');

  return (
    <div className={s.page}>
      <NavLink navigation={(navigate) => navigate.to(CatalogRoute)}>
        {({ anchor }) => (
          <a {...anchor} className={s.link}>
            В каталог
          </a>
        )}
      </NavLink>
      <Typography size="h4" weight="semi-bold">
        <h1>Ваш заказ</h1>
      </Typography>
      {!order ? (
        <section className={s.panel}>
          <Typography size="body-s" weight="regular">
            <p>Заказ не найден. Проверьте ссылку и убедитесь, что вошли в аккаунт, с которого оформляли заказ.</p>
          </Typography>
        </section>
      ) : (
        <div className={s.layout}>
          <section className={s.panel}>
            <Typography size="caption-l" weight="regular">
              <p className={s.secondary}>№ {order.externalUuid}</p>
            </Typography>
            <OrderItems order={order} />
          </section>
          <aside className={summaryClassName}>
            <div role="status" aria-live="polite">
              <Typography size="h6" weight="semi-bold">
                <h2>{orderStatus(order.status)}</h2>
              </Typography>
            </div>
            <div className={s.total}>
              <Typography size="body-s" weight="regular">
                <span>Итого</span>
              </Typography>
              <Typography size="h6" weight="semi-bold">
                <span>{formatMoney(order.management.currentTotal, order.snapshot.currencyCode)}</span>
              </Typography>
            </div>
            {hasFinances ? <OrderFinances /> : null}
            {order.management.inProcess ? (
              <Typography size="caption-l" weight="regular">
                <p className={s.secondary} role="status">
                  Заказ обрабатывается. Обновите страницу, чтобы увидеть актуальное состояние.
                </p>
              </Typography>
            ) : null}
            {order.status === 'ready' ? (
              <>
                {order.paymentDueAt ? (
                  <Typography size="caption-l" weight="regular">
                    <p className={s.secondary}>
                      Оплатить до{' '}
                      {new Intl.DateTimeFormat('ru-RU', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                        timeZone: 'Europe/Moscow',
                      }).format(new Date(order.paymentDueAt))}{' '}
                      (МСК)
                    </p>
                  </Typography>
                ) : null}
                <Button
                  type="button"
                  target="info"
                  inProcess={submit.inProcess}
                  disabled={order.management.inProcess || cancel.inProcess}
                  onClick={() => {
                    void submit(order.version).catch(() => undefined);
                  }}
                >
                  Начать тестовую оплату
                </Button>
                <Button
                  type="button"
                  style="secondary"
                  target="destructive"
                  inProcess={cancel.inProcess}
                  disabled={order.management.inProcess || submit.inProcess}
                  onClick={() => {
                    void cancel(order.version).catch(() => undefined);
                  }}
                >
                  Отменить заказ
                </Button>
              </>
            ) : null}
            {order.status === 'processing' ? (
              <Typography size="caption-l" weight="regular">
                <p className={s.secondary}>
                  Тестовая оплата подтвердится примерно через 10 секунд. Обновите страницу, чтобы увидеть результат.
                  Реальные деньги не списываются.
                </p>
              </Typography>
            ) : null}
            {order.status === 'ready' && order.paymentUuid ? (
              <Typography size="caption-l" weight="regular">
                <p className={s.secondary}>Предыдущая попытка оплаты не прошла. Можно попробовать снова.</p>
              </Typography>
            ) : null}
            {order.status === 'rejected' ? (
              <Typography size="body-s" weight="regular">
                <p>
                  Товары не удалось зарезервировать. Они остались в корзине — проверьте доступность и попробуйте снова.
                </p>
              </Typography>
            ) : null}
            {order.status === 'cancelled' ? (
              <Typography size="caption-l">
                <p className={s.secondary}>Заказ отменён. Резерв товаров снят.</p>
              </Typography>
            ) : null}
            {order.status === 'expired' ? (
              <Typography size="body-s" weight="regular">
                <p>Резерв снят. Для новой покупки выберите товары в каталоге.</p>
              </Typography>
            ) : null}
            {order.status === 'draft' ? (
              <NavLink
                navigation={(navigate) => navigate.to(CheckoutRoute, { params: { externalUuid: order.externalUuid } })}
              >
                {({ anchor }) => (
                  <a {...anchor} className={s.link}>
                    Продолжить оформление
                  </a>
                )}
              </NavLink>
            ) : null}
            {hasPersonalLink ? (
              <Typography size="caption-l" weight="regular">
                <p className={s.secondary}>
                  Сохраните ссылку, чтобы вернуться к заказу. Для просмотра потребуется войти в свой аккаунт.
                </p>
              </Typography>
            ) : null}
            <NavLink navigation={(navigate) => navigate.to(CartRoute)}>
              {({ anchor }) => (
                <a {...anchor} className={s.link}>
                  Открыть корзину
                </a>
              )}
            </NavLink>
          </aside>
        </div>
      )}
    </div>
  );
};
