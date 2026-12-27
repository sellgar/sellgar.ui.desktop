import React from 'react';

import { MarkdownRenderer } from '@sellgar/kit/md';

import s from './default.module.css';

interface IProps {
  product: string | null;
  variant: string | null;
}

export const Description: React.FC<IProps> = (props) => {
  const product = props.product?.trim() ? props.product : null;
  const variant = props.variant?.trim() && props.variant.trim() !== product?.trim() ? props.variant : null;

  return (
    <div className={s.wrapper}>
      {product ? <MarkdownRenderer value={product} /> : null}
      {variant ? <MarkdownRenderer value={variant} /> : null}
    </div>
  );
};
