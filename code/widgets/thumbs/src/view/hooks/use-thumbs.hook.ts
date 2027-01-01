import React from 'react';

import { ThumbsContext } from '../context/thumbs.context';

export const useThumbs = () => {
  const context = React.useContext(ThumbsContext);

  if (context === null) throw new Error('ThumbsProvider is required.');

  return context;
};
