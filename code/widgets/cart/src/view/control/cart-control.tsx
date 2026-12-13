'use client';

import React from 'react';

import { useModuleReady } from '@sellgar/app/next';

import { SessionControl } from './session-control';

export const CartControl: React.FC = () => {
  const ready = useModuleReady();

  return ready ? <SessionControl /> : null;
};
