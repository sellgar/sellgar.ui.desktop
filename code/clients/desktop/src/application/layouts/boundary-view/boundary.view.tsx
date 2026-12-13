import React from 'react';

import type { LayoutViewProps } from '@sellgar/app/next';

export const BoundaryView: React.FC<LayoutViewProps> = (props) => <>{props.children}</>;
