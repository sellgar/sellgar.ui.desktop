import type { ControllerArgs, WithPayload, WithProps } from '@sellgar/app';

import type { OtpChallengeEntity } from '@library/domain';

import type { OtpWidgetProps } from '../../../otp-widget.props';
import type { ConfirmationInput } from './input/confirmation.input';

export abstract class ConfirmationControllerInterface {
  abstract loader(args: ControllerArgs<WithProps<OtpWidgetProps>>): Promise<OtpChallengeEntity>;

  abstract action(
    args: ControllerArgs<WithPayload<ConfirmationInput, WithProps<OtpWidgetProps>>>,
  ): Promise<{ error: { type: string; message: string } } | void>;
}
