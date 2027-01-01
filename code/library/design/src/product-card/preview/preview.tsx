import cn from 'classnames';
import React from 'react';

import { Typography } from '@sellgar/kit';

import { Image } from '../../image';
import s from './default.module.css';

interface IProps {
  imageUrl?: string;
  placeholder: string;
  compact: boolean;
}

export const Preview: React.FC<React.PropsWithChildren<IProps>> = (props) => {
  const wrapperClassName = cn(s.wrapper, {
    [s.compact]: props.compact,
  });

  return (
    <div className={wrapperClassName}>
      {props.children ? <div className={s.slot}>{props.children}</div> : null}
      <div className={s.fallback}>
        {props.imageUrl ? (
          <Image src={props.imageUrl} sizes={props.compact ? '80px' : '192px'} alt="" aria-hidden={true} />
        ) : (
          <Typography size="body-l" weight="medium">
            <span aria-hidden={true}>{props.placeholder}</span>
          </Typography>
        )}
      </div>
    </div>
  );
};
