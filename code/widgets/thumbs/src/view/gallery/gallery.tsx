import React from 'react';

import { useThumbs } from '../hooks/use-thumbs.hook';
import s from './default.module.css';
import { Indicators } from './indicators';
import { Viewport } from './viewport';

export const Gallery: React.FC = () => {
  const thumbs = useThumbs();

  return (
    <div
      className={s.wrapper}
      role="group"
      aria-label={thumbs.alt || 'Изображения'}
      aria-roledescription="галерея миниатюр"
    >
      <div className={s.viewport}>
        <Viewport />
      </div>
      {thumbs.images.length > 1 && (
        <div className={s.indicators}>
          <Indicators />
        </div>
      )}
    </div>
  );
};
