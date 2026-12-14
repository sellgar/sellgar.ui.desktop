'use client';

import React from 'react';

import { SessionRuntimeStateInterface } from '@sellgar/app';
import { Guarded, useDependency } from '@sellgar/app/next';

import { CustomerSessionGuard } from '../../../classes/guard/customer-session/customer-session.guard';
import { CartPopover } from '../popover';

export const SessionControl: React.FC = () => {
  const sessions = useDependency(SessionRuntimeStateInterface);
  const subscribe = React.useCallback((listener: () => void) => sessions.subscribe(listener), [sessions]);
  const getSnapshot = React.useCallback(() => sessions.phase, [sessions]);
  const session = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return (
    <Guarded by={CustomerSessionGuard} context={session} key={session}>
      <CartPopover />
    </Guarded>
  );
};
