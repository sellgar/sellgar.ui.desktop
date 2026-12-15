'use client';

import React from 'react';

import { SessionRuntimeStateInterface } from '@sellgar/app';
import { useDependency } from '@sellgar/app/next';

import { CartPopover } from './control/popover';

export const WidgetView: React.FC = () => {
  const sessions = useDependency(SessionRuntimeStateInterface);
  const subscribe = React.useCallback((listener: () => void) => sessions.subscribe(listener), [sessions]);
  const getSnapshot = React.useCallback(() => sessions.phase, [sessions]);
  const phase = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return phase === 'authenticated' ? <CartPopover /> : null;
};
