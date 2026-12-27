import cn from 'classnames';
import React from 'react';

import type { NavigationRequestFactory } from '@sellgar/app';
import { NavLink } from '@sellgar/app/next';

import s from './default.module.css';
import { Preview } from './preview';
import { Price } from './price';
import { Summary } from './summary';
import { Variant } from './variant';

interface IProps {
  navigation: NavigationRequestFactory;
  name: string;
  variantName: string;
  brandName?: string;
  imageUrl?: string;
  imagePlaceholder: string;
  price: string;
  priceDetails?: ReadonlyArray<{ id: string; label: string; price: string }>;
  size?: 'default' | 'compact';
  action?: React.ReactNode;
}

export const ProductCard: React.FC<IProps> = (props) => {
  const linkLabel = [props.name, props.brandName, props.variantName].filter(Boolean).join(' · ');
  const isCompact = props.size === 'compact';
  const wrapperClassName = cn(s.wrapper, {
    [s['size--compact']]: isCompact,
  });

  return (
    <div className={wrapperClassName}>
      <div className={s.preview}>
        <Preview imageUrl={props.imageUrl} placeholder={props.imagePlaceholder} compact={isCompact} />
      </div>
      <div className={s.body}>
        <div className={s.summary}>
          <NavLink navigation={props.navigation}>
            {({ anchor }) => (
              <a {...anchor} className={s.link} aria-label={linkLabel}>
                <Summary name={props.name} compact={isCompact} />
              </a>
            )}
          </NavLink>
        </div>
        <div className={s.purchase}>
          <Variant name={props.variantName} compact={isCompact} />
          <Price value={props.price} details={props.priceDetails} compact={isCompact} />
          {props.action ? <div className={s.action}>{props.action}</div> : null}
        </div>
      </div>
    </div>
  );
};
