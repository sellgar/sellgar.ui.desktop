import React from 'react';
import { useFormContext } from 'react-hook-form';

import { useLoaderData, useSubmit } from '@sellgar/app/next';
import { Button } from '@sellgar/kit';

import { ConfirmationControllerInterface } from '../../../classes/controller/confirmation/confirmation-controller.interface';

export const Resend: React.FC = () => {
  const challenge = useLoaderData(ConfirmationControllerInterface);
  const submit = useSubmit(ConfirmationControllerInterface);
  const form = useFormContext<{ code: string }>();
  const [now, setNow] = React.useState(Date.now);
  const remaining = Math.max(0, Math.ceil((Date.parse(challenge.retryAt) - now) / 1000));

  React.useEffect(() => {
    setNow(Date.now());
    if (Date.parse(challenge.retryAt) <= Date.now()) return;

    const timer = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(timer);
  }, [challenge.retryAt]);
  const resend = async () => {
    form.clearErrors();
    const result = await submit({ action: 'resend' });

    if (result) form.setError('root.server', result.error);
    else form.reset({ code: '' });
  };

  return (
    <Button
      type="button"
      size="md"
      style="secondary"
      disabled={remaining > 0 || form.formState.isSubmitting || submit.inProcess}
      inProcess={submit.inProcess}
      onClick={resend}
    >
      {remaining > 0 ? `Отправить код через ${remaining} с` : 'Отправить код ещё раз'}
    </Button>
  );
};
