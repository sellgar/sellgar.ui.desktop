'use client';

import React from 'react';

import { NavLink, reactive } from '@sellgar/app/next';
import { Badge, Button, Divider, Modal, Scrollbar, Typography } from '@sellgar/kit';
import { ArrowDownSLineIcon, ArrowUpSLineIcon, ShoppingCart2LineIcon } from '@sellgar/kit/icons';

import { ProductCardExpansion } from '@library/design';
import type { StoreAccountingRecordEntity } from '@library/domain';
import { CartRoute } from '@library/navigation';

import { useCartContext } from '../context/use-cart-context';
import { CartPurchase } from '../purchase';
import { RecordAction } from '../record-action';
import s from './default.module.css';
import { SelectedRecord } from './selected-record';

interface IProps {
  name: string;
  records: readonly StoreAccountingRecordEntity[];
}

export const CartAction: React.FC<IProps> = reactive((props) => {
  const { cart, ready, pending, change } = useCartContext();
  const [open, setOpen] = React.useState(false);
  const [expanded, setExpanded] = React.useState(false);
  const expansionId = React.useId();
  const titleId = React.useId();
  const single = props.records.length === 1 ? props.records[0] : undefined;
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const removedRecord = React.useRef<string | null>(null);
  const selected = props.records.flatMap((record) => {
    const item = cart?.items.find((item) => item.recordUuid === record.uuid && item.quantity > 0);

    return item ? [{ record, item }] : [];
  });

  const quantity = selected.reduce((total, { item }) => total + item.quantity, 0);

  React.useLayoutEffect(() => {
    if (expanded && selected.length === 0) setExpanded(false);

    if (removedRecord.current && !selected.some(({ record }) => record.uuid === removedRecord.current)) {
      buttonRef.current?.focus({ preventScroll: true });
      removedRecord.current = null;
    }
  });

  if (single) {
    return (
      <RecordAction
        name={props.name}
        record={single}
        item={cart?.items?.find((item) => item.recordUuid === single.uuid)}
        busy={pending.has(single.uuid)}
        disabled={!ready}
        loading={pending.has(single.uuid)}
        pendingAction={pending.get(single.uuid)}
        onChange={change}
      />
    );
  }

  return (
    <div className={s.wrapper}>
      <div className={s.actions}>
        <Button
          ref={buttonRef}
          type="button"
          size="sm"
          style="secondary"
          target="info"
          leadIcon={<ShoppingCart2LineIcon />}
          badge={quantity > 0 ? <Badge label={quantity} /> : undefined}
          disabled={!ready || props.records.length === 0}
          aria-label={`${props.name}. Выбрать позицию для корзины${quantity > 0 ? `. В корзине: ${quantity} шт.` : ''}`}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          {props.records.length === 0 ? 'Нет в наличии' : 'В корзину'}
        </Button>
        {selected.length > 0 ? (
          <Button.Icon
            type="button"
            size="sm"
            style="secondary"
            target="info"
            leadIcon={expanded ? <ArrowUpSLineIcon /> : <ArrowDownSLineIcon />}
            aria-label={`${props.name}. ${expanded ? 'Скрыть' : 'Показать'} добавленные позиции`}
            aria-expanded={expanded}
            aria-controls={expansionId}
            onClick={() => setExpanded((value) => !value)}
          />
        ) : null}
      </div>
      {selected.length > 0 ? (
        <ProductCardExpansion id={expansionId} open={expanded}>
          <div className={s.selected}>
            {selected.map(({ record, item }, index) => (
              <React.Fragment key={record.uuid}>
                {index > 0 ? <Divider /> : null}
                <SelectedRecord
                  name={props.name}
                  record={record}
                  item={item}
                  busy={pending.has(record.uuid)}
                  disabled={!ready}
                  loading={pending.has(record.uuid)}
                  pendingAction={pending.get(record.uuid)}
                  onChange={(recordUuid, quantity) => {
                    if (quantity === 0) removedRecord.current = recordUuid;

                    void change(recordUuid, quantity);
                  }}
                />
              </React.Fragment>
            ))}
          </div>
        </ProductCardExpansion>
      ) : null}
      <Modal open={open} onClose={() => setOpen(false)}>
        <section className={s.options} aria-labelledby={titleId}>
          <Modal.Close aria-label="Закрыть выбор позиции" autoFocus={true} />
          <Typography size="body-m" weight="medium">
            <h2 id={titleId} className={s.heading}>
              {props.name}
            </h2>
          </Typography>
          <div className={s.scroll}>
            <Scrollbar floatingHorizontalScrollbar={false}>
              <div className={s.content}>
                <CartPurchase records={props.records} />
              </div>
            </Scrollbar>
          </div>
          <div className={s.footer}>
            <div className={s.footerAction}>
              <Button type="button" size="sm" style="primary" onClick={() => setOpen(false)}>
                Продолжить покупки
              </Button>
            </div>
            <div className={s.footerAction}>
              <NavLink navigation={(navigate) => navigate.to(CartRoute)}>
                {({ anchor }) => (
                  <Button.Anchor
                    {...anchor}
                    size="sm"
                    style="ghost"
                    onClick={(event) => {
                      setOpen(false);
                      anchor.onClick(event);
                    }}
                  >
                    Перейти в корзину
                  </Button.Anchor>
                )}
              </NavLink>
            </div>
          </div>
        </section>
      </Modal>
    </div>
  );
});
