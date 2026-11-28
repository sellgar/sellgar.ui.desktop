'use client';

import { useRouter } from 'next/navigation';
import React from 'react';

import { useApplication } from '@sellgar/app/next';

import { BrowserCommerceNavigation } from './browser-commerce-navigation';

export const CommerceNavigationHost: React.FC<React.PropsWithChildren> = ({ children }) => {
  const app = useApplication();
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const complete = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    if (pending) return;

    complete.current?.();
    complete.current = null;
  }, [pending]);

  React.useEffect(() => {
    if (!app) return;

    const disconnect = app.getDependency(BrowserCommerceNavigation).connect(
      (href) =>
        new Promise<void>((resolve) => {
          complete.current = resolve;
          startTransition(() => router.push(href));
        }),
    );

    return () => {
      disconnect();
      complete.current?.();
      complete.current = null;
    };
  }, [app, router]);

  return children;
};
