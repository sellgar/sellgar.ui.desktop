import { Controller, Inject, NavigateServiceInterface } from '@sellgar/app';
import { SignInRoute } from '@library/navigation';

import { AuthenticationRequiredService } from '../../service/authentication-required/authentication-required.service';
import { SignInControllerInterface } from './sign-in-controller.interface';

@Controller()
export class SignInController implements SignInControllerInterface {
  constructor(
    @Inject(NavigateServiceInterface) private readonly navigation: Pick<NavigateServiceInterface, 'to'>,
    @Inject(AuthenticationRequiredService) private readonly authentication: AuthenticationRequiredService,
  ) {}

  async action(): Promise<void> {
    this.authentication.close();
    await this.navigation.to(SignInRoute, { saveCurrentLocation: true });
  }
}
