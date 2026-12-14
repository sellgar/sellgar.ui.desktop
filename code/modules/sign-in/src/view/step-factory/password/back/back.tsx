import React from 'react';

import { useSubmit } from '@sellgar/app/next';
import { Button } from '@sellgar/kit';

import { AuthenticationControllerInterface } from '../../../../classes/controller/authentication/authentication-controller.interface';
import { SignInControllerInterface } from '../../../../classes/controller/sign-in/sign-in-controller.interface';

export const Back: React.FC = () => {
  const password = useSubmit(SignInControllerInterface);
  const submit = useSubmit(AuthenticationControllerInterface);

  return (
    <Button
      type="button"
      disabled={password.inProcess}
      size="md"
      style="secondary"
      onClick={() => submit({ action: 'code' })}
    >
      Вернуться к коду
    </Button>
  );
};
