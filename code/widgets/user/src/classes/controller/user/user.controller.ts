import {
  ApplicationStoreInterface,
  Controller,
  Inject,
  NavigateServiceInterface,
  SessionRuntimeStateInterface,
} from '@sellgar/app';

import { AuthenticationServiceInterface } from '@library/domain';
import { SignInRoute } from '@library/navigation';

import { UserControllerInterface } from './user-controller.interface';

@Controller()
export class UserController extends UserControllerInterface {
  constructor(
    @Inject(AuthenticationServiceInterface) private readonly authentication: AuthenticationServiceInterface,
    @Inject(ApplicationStoreInterface) private readonly store: ApplicationStoreInterface,
    @Inject(SessionRuntimeStateInterface) private readonly session: SessionRuntimeStateInterface,
    @Inject(NavigateServiceInterface) private readonly navigation: NavigateServiceInterface,
  ) {
    super();
  }

  async action(args: Parameters<UserControllerInterface['action']>[0]): Promise<void> {
    args.signal.throwIfAborted();

    if (args.payload === 'sign-in') {
      await this.navigation.to(SignInRoute, { saveCurrentLocation: true });

      return;
    }

    await this.authentication.signOut(args.signal);
    args.signal.throwIfAborted();
    this.store.clear();
    this.session.setAnonymous();
  }
}
