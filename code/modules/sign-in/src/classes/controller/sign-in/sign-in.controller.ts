import {
  ApplicationStoreInterface,
  Controller,
  HttpException,
  Inject,
  NetworkError,
  SessionRuntimeStateInterface,
} from '@sellgar/app';

import { AuthenticationServiceInterface, ProfileEntity, ProfileServiceInterface } from '@library/domain';

import { SignInControllerInterface } from './sign-in-controller.interface';

@Controller()
export class SignInController implements SignInControllerInterface {
  constructor(
    @Inject(AuthenticationServiceInterface) private readonly authentication: AuthenticationServiceInterface,
    @Inject(ProfileServiceInterface) private readonly profiles: ProfileServiceInterface,
    @Inject(ApplicationStoreInterface) private readonly store: ApplicationStoreInterface,
    @Inject(SessionRuntimeStateInterface) private readonly session: SessionRuntimeStateInterface,
  ) {}

  async action(
    args: Parameters<SignInControllerInterface['action']>[0],
  ): ReturnType<SignInControllerInterface['action']> {
    try {
      await this.authentication.login(args.payload, args.signal);
      const profile = await this.profiles.get(args.signal);

      if (args.signal.aborted) return;

      this.store.set(ProfileEntity, profile);
      this.session.setAuthenticated();
    } catch (error) {
      if (args.signal?.aborted) throw error;

      if (error instanceof HttpException) {
        if (error.status === 401 || error.status === 403) {
          return { error: { type: 'server', message: 'Неверный логин или пароль.' } };
        }

        if (error.status === 429) {
          return { error: { type: 'server', message: 'Слишком много попыток. Попробуйте позже.' } };
        }
      }

      if (error instanceof HttpException || error instanceof NetworkError) {
        return { error: { type: 'server', message: 'Не удалось войти. Проверьте соединение и попробуйте ещё раз.' } };
      }

      throw error;
    }
  }
}
