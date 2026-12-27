import React from 'react';

import type { NavigationRequestFactory } from '@sellgar/app';
import { NavLink } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import { Image } from '@library/design';

import s from './default.module.css';

interface IProps {
  name: string;
  navigation: NavigationRequestFactory;
  imageUrl?: string;
}

export const CategoryCard: React.FC<React.PropsWithChildren<IProps>> = (props) => (
  <div className={s.wrapper}>
    <NavLink navigation={props.navigation}>
      {({ anchor }) => (
        <a {...anchor} className={s.link}>
          <div className={s.preview}>
            {props.imageUrl ? (
              <Image src={props.imageUrl} sizes="160px" alt="" aria-hidden={true} />
            ) : (
              <Typography size="body-l" weight="medium">
                <span aria-hidden={true}>{props.name.slice(0, 1).toUpperCase()}</span>
              </Typography>
            )}
          </div>
          <Typography size="body-s" weight="semi-bold">
            <h2 className={s.title}>{props.name}</h2>
          </Typography>
        </a>
      )}
    </NavLink>
    {props.children}
  </div>
);
