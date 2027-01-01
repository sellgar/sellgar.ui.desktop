import React from 'react';

import { useThumbs } from '../../hooks/use-thumbs.hook';
import s from './default.module.css';
import { Indicator } from './indicator';

export const Indicators: React.FC = () => {
  const thumbs = useThumbs();

  return (
    <div className={s.wrapper} role="group" aria-label="Выбор миниатюры">
      {thumbs.images.map((image, index) => (
        <Indicator key={image} image={image} position={index + 1} />
      ))}
    </div>
  );
};
