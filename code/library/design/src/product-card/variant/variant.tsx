import React from 'react';

import { Badge, Typography } from '@sellgar/kit';

import s from './default.module.css';

interface IProps {
  name: string;
  compact: boolean;
}

export const Variant: React.FC<IProps> = (props) => {
  if (!props.name) return null;

  return (
    <div className={s.wrapper} title={props.name}>
      {props.compact ? (
        <Typography size="caption-m" weight="regular">
          <div className={s.text}>{props.name}</div>
        </Typography>
      ) : (
        <Badge label={props.name} size="sm" color="blue" />
      )}
    </div>
  );
};
