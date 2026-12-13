'use client';

import React from 'react';

import { useDependency, useSubmit } from '@sellgar/app/next';
import { Button, Modal, Typography } from '@sellgar/kit';

import { SignInControllerInterface } from '../classes/controller/sign-in/sign-in-controller.interface';
import { AuthenticationRequiredService } from '../classes/service/authentication-required/authentication-required.service';
import s from './default.module.scss';

export const FeatureView: React.FC = () => {
  const authentication = useDependency(AuthenticationRequiredService);
  const open = React.useSyncExternalStore(authentication.subscribe, authentication.getSnapshot, () => false);
  const submit = useSubmit(SignInControllerInterface);

  return (
    <Modal open={open} onClose={() => authentication.close()}>
      <section
        className={s.wrapper}
        aria-labelledby="authentication-required-title"
        aria-describedby="authentication-required-description"
      >
        <Typography size="h6" weight="semi-bold">
          <h2 id="authentication-required-title">Войдите, чтобы продолжить</h2>
        </Typography>
        <Typography size="body-s">
          <p id="authentication-required-description">Для продолжения нужно авторизоваться.</p>
        </Typography>
        <div className={s.actions}>
          <Button type="button" size="sm" style="secondary" autoFocus={true} onClick={() => authentication.close()}>
            Отмена
          </Button>
          <Button type="button" size="sm" inProcess={submit.inProcess} onClick={() => void submit()}>
            Войти
          </Button>
        </div>
      </section>
    </Modal>
  );
};
