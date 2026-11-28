'use client';

import cn from 'classnames';
import React from 'react';

import { Link, useController, useLoaderData, useModuleReady, useRevalidate, useSubmit } from '@sellgar/app/next';
import { Button, Typography } from '@sellgar/kit';

import { formatMoney } from '../../presentation/format-money';
import { OrderItems } from '../../presentation/order-items';
import { orderStatus } from '../../presentation/order-status';
import { OrderControllerInterface } from '../classes/controller/order/order-controller.interface';
import s from './default.module.css';
import { OrderFinances } from './order-finances';

export const ModuleView: React.FC = () => {
  const { order, hasPersonalLink } = useLoaderData(OrderControllerInterface);
  const ready = useModuleReady();
  const controller = useController(OrderControllerInterface);
  const revalidate = useRevalidate(OrderControllerInterface);
  const submit = useSubmit(OrderControllerInterface);
  const revalidation = React.useRef(revalidate);
  const summaryClassName = cn(s.panel, s.summary);
  const hasFinances =
    order !== null &&
    (order.management.currentTotal !== order.snapshot.itemsTotal ||
      order.management.paidAmount !== '0.00' ||
      order.management.refundedAmount !== '0.00' ||
      order.management.refundPendingAmount !== '0.00' ||
      order.management.refundDueAmount !== '0.00');

  React.useEffect(() => {
    revalidation.current = revalidate;
  }, [revalidate]);
  React.useEffect(() => {
    if (ready) return controller.observe(() => revalidation.current());
  }, [controller, ready]);

  return (
    <div className={s.page}>
      <Link className={s.link} href="/">
        В каталог
      </Link>
      <Typography size="h4" weight="semi-bold">
        <h1>Ваш заказ</h1>
      </Typography>
      {!order ? (
        <section className={s.panel}>
          <Typography size="body-s" weight="regular">
            <p>
              Заказ не найден. Проверьте персональную ссылку или вернитесь в той же сессии, в которой его оформляли.
            </p>
          </Typography>
        </section>
      ) : (
        <div className={s.layout}>
          <section className={s.panel}>
            <Typography size="caption-l" weight="regular">
              <p className={s.secondary}>№ {order.uuid}</p>
            </Typography>
            <OrderItems order={order} />
            {order.phone ? (
              <Typography size="caption-l" weight="regular">
                <p className={s.secondary}>Телефон: {order.phone}</p>
              </Typography>
            ) : null}
            {order.email ? (
              <Typography size="caption-l" weight="regular">
                <p className={s.secondary}>Email: {order.email}</p>
              </Typography>
            ) : null}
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
                  Обновляем заказ. Актуальные данные появятся автоматически.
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
                  disabled={!ready || order.management.inProcess}
                  onClick={() => {
                    void submit()
                      .then(() => revalidate())
                      .catch(() => undefined);
                  }}
                >
                  Начать тестовую оплату
                </Button>
              </>
            ) : null}
            {order.status === 'processing' ? (
              <Typography size="caption-l" weight="regular">
                <p className={s.secondary}>
                  Тестовая оплата подтвердится автоматически примерно через 10 секунд. Реальные деньги не списываются.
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
            {order.status === 'expired' ? (
              <Typography size="body-s" weight="regular">
                <p>Резерв снят. Для новой покупки выберите товары в каталоге.</p>
              </Typography>
            ) : null}
            {order.status === 'draft' ? (
              <Link className={s.link} href={`/checkout/${order.uuid}`}>
                Продолжить оформление
              </Link>
            ) : null}
            {hasPersonalLink ? (
              <Typography size="caption-l" weight="regular">
                <p className={s.secondary}>
                  Сохраните персональную ссылку. По ней можно вернуться к заказу; не передавайте её посторонним.
                </p>
              </Typography>
            ) : null}
            <Link className={s.link} href="/cart">
              Открыть корзину
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
};
