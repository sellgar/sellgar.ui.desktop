'use client';

import React from 'react';

import { Gallery } from './gallery';
import { ThumbsProvider } from './provider';

export const WidgetView: React.FC = () => (
  <ThumbsProvider>
    <Gallery />
  </ThumbsProvider>
);
