import React from 'react';

import { Typography } from '@sellgar/kit';

import s from './default.module.css';
import { Details } from './details';

interface IProps {
  value: string;
  compact: boolean;
  details?: ReadonlyArray<{ id: string; label: string; price: string }>;
}

export const Price: React.FC<IProps> = (props) => {
  return (
    <div className={s.wrapper}>
      <Typography size={props.compact ? 'caption-l' : 'body-m'} weight={props.compact ? 'semi-bold' : 'medium'}>
        <div className={s.value}>{props.value}</div>
      </Typography>
      {props.details && props.details.length > 0 && (
        <div className={s.details}>
          <Details items={props.details} />
        </div>
      )}
    </div>
  );
};
