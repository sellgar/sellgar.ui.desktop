import React from 'react';

import { useLoaderData } from '@sellgar/app/next';

import { AuthenticationControllerInterface } from '../../classes/controller/authentication/authentication-controller.interface';
import { Confirmation } from './confirmation';
import { Email } from './email';
import { Password } from './password';
import { Setup } from './setup';

export const StepFactory: React.FC = () => {
  const { step } = useLoaderData(AuthenticationControllerInterface);

  switch (step) {
    case 'email':
      return <Email />;
    case 'code':
      return <Confirmation />;
    case 'password':
      return <Password />;
    case 'set_password':
      return <Setup />;
  }
};
