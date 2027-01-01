import React from 'react';

interface ThumbsContextValue {
  images: readonly string[];
  requestedImages: readonly string[];
  activeImage: string | undefined;
  displayedImage: string | undefined;
  activeIndex: number;
  alt: string;
  loading: 'lazy' | 'eager';
  fit: 'contain' | 'cover';
  sizes: string;
  select(image: string): void;
  reset(): void;
  markReady(image: string): void;
}

export const ThumbsContext = React.createContext<ThumbsContextValue | null>(null);
