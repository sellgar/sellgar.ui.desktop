import { Controller, Inject } from '@sellgar/app';
import { NextNavigateServiceInterface } from '@sellgar/app/next';

import { SessionAuthenticationInterface, SessionRequestError } from '@library/session';

import { SignInControllerInterface } from './sign-in-controller.interface';

@Controller()
export class SignInController implements SignInControllerInterface {
  constructor(
    @Inject(SessionAuthenticationInterface) private readonly authentication: SessionAuthenticationInterface,
    @Inject(NextNavigateServiceInterface) private readonly navigation: NextNavigateServiceInterface,
  ) {}

  async action(
    args: Parameters<SignInControllerInterface['action']>[0],
  ): ReturnType<SignInControllerInterface['action']> {
    try {
      await this.authentication.login(args.payload, args.signal);
    } catch (error) {
      if (args.signal?.aborted) throw error;

      if (error instanceof SessionRequestError) {
        if (error.status === 401 || error.status === 403) {
          return { error: { type: 'server', message: 'Неверный логин или пароль.' } };
        }

        if (error.status === 429) {
          return { error: { type: 'server', message: 'Слишком много попыток. Попробуйте позже.' } };
        }
      }

      if (error instanceof SessionRequestError || error instanceof TypeError) {
        return { error: { type: 'server', message: 'Не удалось войти. Проверьте соединение и попробуйте ещё раз.' } };
      }

      throw error;
    }

    await this.navigation.to('/', { replace: true });
  }
}
