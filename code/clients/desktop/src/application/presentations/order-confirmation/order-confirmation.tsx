'use client';

import React from 'react';

import type { UserRequestConfirmViewProps } from '@sellgar/app/react';
import { Button, Modal, Typography } from '@sellgar/kit';

import s from './default.module.css';

export const OrderConfirmationView: React.FC<UserRequestConfirmViewProps> = (props) => (
  <Modal open={true} onClose={props.cancel}>
    <div className={s.wrapper}>
      <Typography size="body-m" weight="semi-bold">
        <p>{props.request.payload.title}</p>
      </Typography>
      <Typography size="caption-l">
        <p>{props.request.payload.description}</p>
      </Typography>
      <div className={s.actions}>
        <Button size="sm" style="secondary" autoFocus={true} onClick={props.cancel}>
          {props.request.payload.cancelText}
        </Button>
        <Button size="sm" target="destructive" onClick={() => props.apply()}>
          {props.request.payload.applyText}
        </Button>
      </div>
    </div>
  </Modal>
);
