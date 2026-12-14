import React from 'react';

import { useSubmit } from '@sellgar/app/next';
import { Button } from '@sellgar/kit';

import { AuthenticationControllerInterface } from '../../../../classes/controller/authentication/authentication-controller.interface';
import s from './default.module.css';

export const Alternatives: React.FC = () => {
  const submit = useSubmit(AuthenticationControllerInterface);

  return (
    <div className={s.wrapper}>
      <Button type="button" size="sm" style="secondary" onClick={() => submit({ action: 'password' })}>
        Войти с паролем
      </Button>
      <Button type="button" size="sm" style="ghost" onClick={() => submit({ action: 'change_email' })}>
        Изменить email
      </Button>
    </div>
  );
};
