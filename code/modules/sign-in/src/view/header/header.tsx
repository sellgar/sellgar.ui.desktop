import React from 'react';

import { useLoaderData } from '@sellgar/app/next';
import { Typography } from '@sellgar/kit';

import { AuthenticationControllerInterface } from '../../classes/controller/authentication/authentication-controller.interface';

export const Header: React.FC = () => {
  const state = useLoaderData(AuthenticationControllerInterface);
  const titles = {
    email: 'Вход или регистрация',
    code: 'Подтвердите email',
    password: 'Вход с паролем',
    set_password: 'Установите пароль',
  };

  return (
    <div>
      <Typography size="h4" weight="semi-bold">
        <h1 id="sign-in-title">{titles[state.step]}</h1>
      </Typography>
      {state.step !== 'email' && (
        <Typography size="caption-l">
          <p>{state.login}</p>
        </Typography>
      )}
    </div>
  );
};
