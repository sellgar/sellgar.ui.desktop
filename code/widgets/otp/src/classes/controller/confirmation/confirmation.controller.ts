import { Controller, HttpException, Inject, NetworkError, RevalidateServiceInterface } from '@sellgar/app';

import { ConfirmationControllerInterface } from './confirmation-controller.interface';

@Controller()
export class ConfirmationController implements ConfirmationControllerInterface {
  constructor(@Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface) {}

  async loader(args: Parameters<ConfirmationControllerInterface['loader']>[0]) {
    return args.props.process.getChallenge();
  }

  async action(args: Parameters<ConfirmationControllerInterface['action']>[0]) {
    try {
      if (args.payload.action === 'verify') await args.props.process.verify(args.payload.code, args.signal);
      else {
        await args.props.process.resend(args.signal);
        await this.revalidation.revalidate(ConfirmationControllerInterface, { signal: args.signal });
      }
    } catch (error) {
      if (args.signal.aborted) throw error;

      if (error instanceof HttpException) {
        const messages: Record<number, string> = {
          400: 'Неверный код. Проверьте его и попробуйте ещё раз.',
          403: 'Подтверждение недоступно. Обратитесь в поддержку.',
          410: 'Код истёк или больше недоступен. Запросите новый.',
          429: 'Слишком много попыток. Попробуйте позже.',
        };

        return {
          error: {
            type: 'server',
            message: messages[error.status] ?? 'Не удалось подтвердить код. Попробуйте ещё раз.',
          },
        };
      }

      if (error instanceof NetworkError)
        return { error: { type: 'server', message: 'Не удалось связаться с сервером. Попробуйте ещё раз.' } };

      throw error;
    }
  }
}
