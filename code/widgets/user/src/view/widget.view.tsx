'use client';

import React from 'react';

import { ApplicationStoreInterface } from '@sellgar/app';
import { NavLink, useDependency, useSubmit } from '@sellgar/app/next';
import { Button, LinkTypography, Popover, Typography } from '@sellgar/kit';
import { CloseLineIcon, LogoutBoxLineIcon, UserLineIcon } from '@sellgar/kit/icons';

import { ProfileEntity } from '@library/domain';
import { ProfileRoute } from '@library/navigation';

import { UserControllerInterface } from '../classes/controller/user/user-controller.interface';
import s from './default.module.css';

export const WidgetView: React.FC = () => {
  const store = useDependency(ApplicationStoreInterface);
  const profile = store.get(ProfileEntity);
  const submit = useSubmit(UserControllerInterface);
  const [open, setOpen] = React.useState(false);
  const name = [profile?.person?.name, profile?.person?.surname].filter(Boolean).join(' ') || 'Личный кабинет';

  if (!profile) {
    return (
      <Button
        type="button"
        style="ghost"
        size="md"
        leadIcon={<UserLineIcon />}
        disabled={submit.inProcess}
        onClick={() => void submit('sign-in')}
      >
        Войти
      </Button>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen} placement="bottom-end">
      <Popover.Trigger>
        <Button
          type="button"
          style="ghost"
          size="md"
          leadIcon={<UserLineIcon />}
          aria-label="Профиль пользователя"
          aria-haspopup="dialog"
          aria-expanded={open}
        >
          Профиль
        </Button>
      </Popover.Trigger>
      <Popover.Content>
        <section className={s.wrapper} aria-label="Профиль пользователя">
          <div className={s.header}>
            <Typography size="body-l" weight="semi-bold">
              <h2 className={s.name}>{name}</h2>
            </Typography>
            <Button.Icon
              type="button"
              style="ghost"
              leadIcon={<CloseLineIcon />}
              aria-label="Закрыть профиль"
              onClick={() => setOpen(false)}
            />
          </div>
          <NavLink navigation={(navigate) => navigate.to(ProfileRoute)}>
            {({ anchor }) => (
              <Typography size="caption-l" weight="medium">
                <LinkTypography>
                  <a
                    {...anchor}
                    onClick={(event) => {
                      setOpen(false);
                      anchor.onClick?.(event);
                    }}
                  >
                    Редактировать профиль
                  </a>
                </LinkTypography>
              </Typography>
            )}
          </NavLink>
          {submit.error ? (
            <Typography size="caption-l" weight="regular">
              <p className={s.error} role="alert">
                Не удалось выйти. Попробуйте ещё раз.
              </p>
            </Typography>
          ) : null}
          <Button
            type="button"
            style="secondary"
            target="destructive"
            size="md"
            leadIcon={<LogoutBoxLineIcon />}
            disabled={submit.inProcess}
            inProcess={submit.inProcess}
            onClick={() => void submit('sign-out')}
          >
            Выйти
          </Button>
        </section>
      </Popover.Content>
    </Popover>
  );
};
