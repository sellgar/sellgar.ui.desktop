'use client';

import React from 'react';

import { Divider, ToolTip } from '@sellgar/kit';

import s from './default.module.css';
import { Trigger } from './trigger';

interface IProps {
  items: ReadonlyArray<{ id: string; label: string; price: string }>;
}

export const Details: React.FC<IProps> = (props) => (
  <ToolTip size="md" placement="top-start">
    <ToolTip.Trigger>
      <Trigger />
    </ToolTip.Trigger>
    <ToolTip.Content>
      <ToolTip.Content.Label>Доступные цены</ToolTip.Content.Label>
      <div className={s.list}>
        {props.items.map((item, index) => (
          <React.Fragment key={item.id}>
            {index > 0 && <Divider />}
            <div>
              {item.label && <ToolTip.Content.Label>{item.label}</ToolTip.Content.Label>}
              <ToolTip.Content.Caption>{item.price}</ToolTip.Content.Caption>
            </div>
          </React.Fragment>
        ))}
      </div>
    </ToolTip.Content>
  </ToolTip>
);
