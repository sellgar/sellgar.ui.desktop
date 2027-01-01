import React from 'react';

import { Image as PreviewImage } from '@library/design';

import { useThumbs } from '../../../hooks/use-thumbs.hook';
import s from './default.module.css';

interface IProps {
  src: string;
}

export const Image: React.FC<IProps> = (props) => {
  const thumbs = useThumbs();
  const visible = props.src === thumbs.displayedImage;

  return (
    <div className={s.wrapper} data-visible={visible} aria-hidden={!visible}>
      <PreviewImage
        src={props.src}
        alt={thumbs.alt}
        sizes={thumbs.sizes}
        fit={thumbs.fit}
        loading={thumbs.loading}
        draggable={false}
        onLoad={() => thumbs.markReady(props.src)}
        onError={() => thumbs.markReady(props.src)}
      />
    </div>
  );
};
