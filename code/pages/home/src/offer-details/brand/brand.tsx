import React from 'react';

import type { NavigationRequestFactory } from '@sellgar/app';
import { NavLink } from '@sellgar/app/next';
import { Image, Typography } from '@sellgar/kit';

import s from './default.module.css';

interface IProps {
  name: string;
  imageUrl?: string;
  navigation: NavigationRequestFactory;
}

export const Brand: React.FC<IProps> = (props) => {
  return (
    <div className={s.wrapper}>
      <Typography size="caption-l" weight="regular">
        <span className={s.label}>Ещё от</span>
      </Typography>
      <NavLink navigation={props.navigation}>
        {({ anchor }) => (
          <a {...anchor} className={s.link} aria-label={`Все товары бренда ${props.name}`}>
            {props.imageUrl ? (
              <Image src={props.imageUrl} className={s.image} aria-hidden={true} />
            ) : (
              <Typography size="caption-l" weight="medium">
                <span className={s.name}>{props.name}</span>
              </Typography>
            )}
          </a>
        )}
      </NavLink>
    </div>
  );
};
