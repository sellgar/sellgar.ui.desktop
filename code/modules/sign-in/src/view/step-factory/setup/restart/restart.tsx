import React from 'react';
import { useFormContext } from 'react-hook-form';

import { useSubmit } from '@sellgar/app/next';
import { Button } from '@sellgar/kit';

import { AuthenticationControllerInterface } from '../../../../classes/controller/authentication/authentication-controller.interface';

export const Restart: React.FC = () => {
  const submit = useSubmit(AuthenticationControllerInterface);
  const {
    formState: { isSubmitting },
  } = useFormContext();

  return (
    <Button
      type="button"
      size="sm"
      style="ghost"
      disabled={isSubmitting}
      onClick={() => submit({ action: 'change_email' })}
    >
      Начать заново
    </Button>
  );
};
