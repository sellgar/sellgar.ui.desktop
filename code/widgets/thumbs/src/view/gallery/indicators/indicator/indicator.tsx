import React from 'react';

import { Button, Dot } from '@sellgar/kit';

import { useThumbs } from '../../../hooks/use-thumbs.hook';
import s from './default.module.css';

interface IProps {
  image: string;
  position: number;
}

export const Indicator: React.FC<IProps> = (props) => {
  const thumbs = useThumbs();
  const active = props.image === thumbs.activeImage;

  return (
    <div className={s.wrapper}>
      <Button.Icon
        type="button"
        size="xs"
        style="ghost"
        target="info"
        shape="pill"
        leadIcon={<Dot size={active ? 'md' : 'xs'} color="blue" />}
        aria-label={`Показать миниатюру ${props.position}`}
        aria-pressed={active}
        onClick={() => thumbs.select(props.image)}
      />
    </div>
  );
};
