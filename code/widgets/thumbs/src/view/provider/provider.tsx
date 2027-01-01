import React from 'react';

import { useWidgetProps } from '@sellgar/app/next';

import type { ThumbsWidgetProps } from '../../thumbs-widget.props';
import { ThumbsContext } from '../context/thumbs.context';

interface Selection {
  selectedImage?: string;
  displayedImage?: string;
  requestedImages: string[];
  readyImages: string[];
}

export const ThumbsProvider: React.FC<React.PropsWithChildren> = (props) => {
  const { images, alt = '', loading = 'lazy', fit = 'contain', sizes = '192px' } = useWidgetProps<ThumbsWidgetProps>();
  const [selection, setSelection] = React.useState<Selection>({ requestedImages: [], readyImages: [] });
  const uniqueImages = [...new Set(images.filter(Boolean))];
  const activeIndex = Math.max(
    0,
    uniqueImages.findIndex((image) => image === selection.selectedImage),
  );
  const activeImage = uniqueImages[activeIndex];
  const displayedImage = uniqueImages.find((image) => image === selection.displayedImage);

  const select = (image: string) => {
    setSelection((previous) => {
      if (previous.selectedImage === image) return previous;

      return {
        ...previous,
        selectedImage: image,
        displayedImage: previous.readyImages.includes(image) ? image : previous.displayedImage,
        requestedImages: previous.requestedImages.includes(image)
          ? previous.requestedImages
          : [...previous.requestedImages, image],
      };
    });
  };

  const markReady = (image: string) => {
    setSelection((previous) => {
      if (previous.readyImages.includes(image)) return previous;

      const selected = uniqueImages.find((item) => item === previous.selectedImage) ?? uniqueImages[0];

      return {
        ...previous,
        readyImages: [...previous.readyImages, image],
        displayedImage: image === selected ? image : previous.displayedImage,
      };
    });
  };

  const value = {
    images: uniqueImages,
    requestedImages: uniqueImages.filter(
      (image, index) =>
        loading === 'eager' || index === 0 || image === activeImage || selection.requestedImages.includes(image),
    ),
    activeImage,
    activeIndex,
    displayedImage: displayedImage ?? (selection.readyImages.includes(activeImage ?? '') ? activeImage : undefined),
    alt,
    loading,
    fit,
    sizes,
    select,
    markReady,
    reset: () => {
      if (uniqueImages[0] !== undefined) select(uniqueImages[0]);
    },
  };

  return <ThumbsContext value={value}>{props.children}</ThumbsContext>;
};
