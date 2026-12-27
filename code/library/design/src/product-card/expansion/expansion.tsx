import React from 'react';

import s from '../default.module.css';

interface IProps extends React.PropsWithChildren {
  id: string;
  open: boolean;
}

export const ProductCardExpansion: React.FC<IProps> = (props) => (
  <div id={props.id} className={s.expansion} data-open={props.open} aria-hidden={!props.open}>
    {props.children}
  </div>
);
