import React from 'react';

import { ImageLineIcon } from '@sellgar/kit/icons';

import { useThumbs } from '../../hooks/use-thumbs.hook';
import s from './default.module.css';
import { Image } from './image';

const SWIPE_DISTANCE = 32;

export const Viewport: React.FC = () => {
  const thumbs = useThumbs();
  const pointerStart = React.useRef<{ id: number; x: number; y: number } | null>(null);

  const selectIndex = (index: number) => {
    const image = thumbs.images[Math.max(0, Math.min(thumbs.images.length - 1, index))];

    if (image !== undefined) thumbs.select(image);
  };

  const handleHover = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || thumbs.images.length < 2) return;

    const area = event.currentTarget.getBoundingClientRect();

    if (area.width > 0) selectIndex(Math.floor(((event.clientX - area.left) / area.width) * thumbs.images.length));
  };

  const handleLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') thumbs.reset();
  };

  const handleSwipeStart = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' || !event.isPrimary || thumbs.images.length < 2) return;

    pointerStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleSwipeEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;

    pointerStart.current = null;

    if (start === null || start.id !== event.pointerId) return;

    const distanceX = event.clientX - start.x;
    const distanceY = event.clientY - start.y;

    if (Math.abs(distanceX) < SWIPE_DISTANCE || Math.abs(distanceX) <= Math.abs(distanceY)) return;

    selectIndex(thumbs.activeIndex + (distanceX < 0 ? 1 : -1));
  };

  const handleSwipeCancel = () => {
    pointerStart.current = null;
  };

  const handleNavigate = (event: React.KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowLeft':
        selectIndex(thumbs.activeIndex - 1);
        break;
      case 'ArrowRight':
        selectIndex(thumbs.activeIndex + 1);
        break;
      case 'Home':
        selectIndex(0);
        break;
      case 'End':
        selectIndex(thumbs.images.length - 1);
        break;
      default:
        return;
    }

    event.preventDefault();
  };

  return (
    <div
      className={s.wrapper}
      role="group"
      aria-label={
        thumbs.images.length > 0 ? `Миниатюра ${thumbs.activeIndex + 1} из ${thumbs.images.length}` : 'Нет изображений'
      }
      aria-busy={thumbs.images.length > 0 && thumbs.displayedImage !== thumbs.activeImage}
      tabIndex={thumbs.images.length > 1 ? 0 : undefined}
      onPointerMove={handleHover}
      onPointerLeave={handleLeave}
      onPointerDown={handleSwipeStart}
      onPointerUp={handleSwipeEnd}
      onPointerCancel={handleSwipeCancel}
      onLostPointerCapture={handleSwipeCancel}
      onKeyDown={handleNavigate}
    >
      {thumbs.images.length > 0 ? (
        thumbs.requestedImages.map((image) => <Image key={image} src={image} />)
      ) : (
        <span className={s.empty} aria-hidden={true}>
          <ImageLineIcon />
        </span>
      )}
    </div>
  );
};
