'use client';

import React from 'react';

import { Guarded, useDependency } from '@sellgar/app/next';

import { SessionContextInterface } from '@library/session';

import { CustomerSessionGuard } from '../../../classes/guard/customer-session/customer-session.guard';
import { CartPopover } from '../popover';

export const SessionControl: React.FC = () => {
  const sessions = useDependency(SessionContextInterface);
  const subscribe = React.useCallback((listener: () => void) => sessions.subscribe(listener), [sessions]);
  const getSnapshot = React.useCallback(() => sessions.getCurrent(), [sessions]);
  const session = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return (
    <Guarded by={CustomerSessionGuard} context={session} key={session?.sessionUuid ?? 'anonymous'}>
      <CartPopover />
    </Guarded>
  );
};
