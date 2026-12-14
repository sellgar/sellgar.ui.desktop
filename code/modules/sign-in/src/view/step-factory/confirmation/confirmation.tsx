import React from 'react';

import { useDependency, WidgetHost } from '@sellgar/app/next';

import { OtpWidget } from '@widget/otp';

import { SignInFlowServiceInterface } from '../../../classes/service/sign-in-flow/sign-in-flow-service.interface';
import { Alternatives } from './alternatives';
import s from './default.module.css';

export const Confirmation: React.FC = () => {
  const process = useDependency(SignInFlowServiceInterface);
  const props = React.useMemo(() => ({ process }), [process]);

  return (
    <div className={s.wrapper}>
      <WidgetHost token={OtpWidget} props={props} />
      <Alternatives />
    </div>
  );
};
