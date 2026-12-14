import { Controller, HttpException, Inject, NetworkError, RevalidateServiceInterface } from '@sellgar/app';

import { SignInFlowServiceInterface } from '../../service/sign-in-flow/sign-in-flow-service.interface';
import { AuthenticationControllerInterface } from './authentication-controller.interface';

@Controller()
export class AuthenticationController implements AuthenticationControllerInterface {
  constructor(
    @Inject(SignInFlowServiceInterface) private readonly authentication: SignInFlowServiceInterface,
    @Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface,
  ) {}

  async loader() {
    return this.authentication.getSnapshot();
  }

  async action(args: Parameters<AuthenticationControllerInterface['action']>[0]) {
    try {
      switch (args.payload.action) {
        case 'request_code':
          await this.authentication.requestCode(args.payload.login, args.signal);
          break;
        case 'password':
          this.authentication.showPassword();
          break;
        case 'code':
          this.authentication.showCode();
          break;
        case 'change_email':
          this.authentication.changeEmail();
          break;
        case 'set_password':
          await this.authentication.setPassword(args.payload.password, args.signal);

          return;
      }
    } catch (error) {
      if (args.signal.aborted) throw error;

      if (error instanceof HttpException || error instanceof NetworkError) {
        let message = 'Не удалось выполнить запрос. Попробуйте ещё раз.';

        if (error instanceof HttpException) {
          if (error.status === 429) message = 'Слишком много запросов. Попробуйте позже.';

          if (error.status === 410) message = 'Подтверждение истекло. Подтвердите email ещё раз.';

          if (error.status === 409) message = 'Пароль уже установлен. Вернитесь ко входу.';
        }

        return { error: { type: 'server' as const, message } };
      }

      throw error;
    }
    await this.revalidation.revalidate(AuthenticationControllerInterface, { signal: args.signal });
  }
}
