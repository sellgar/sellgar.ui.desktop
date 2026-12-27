import cn from 'classnames';
import React from 'react';

import { Typography } from '@sellgar/kit';

import s from './default.module.css';

interface IProps {
  name: string;
  compact: boolean;
}

export const Summary: React.FC<IProps> = (props) => {
  const wrapperClassName = cn(s.wrapper, {
    [s.compact]: props.compact,
  });
  const TitleTag = props.compact ? 'h3' : 'h2';

  return (
    <div className={wrapperClassName}>
      <Typography size={props.compact ? 'caption-m' : 'caption-l'} weight={props.compact ? 'regular' : 'medium'}>
        <TitleTag className={s.title}>
          <span className={s.name} title={props.name}>
            {props.name}
          </span>
        </TitleTag>
      </Typography>
    </div>
  );
};
