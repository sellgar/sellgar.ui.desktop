import { Controller, Inject } from '@sellgar/app';
import { NextNavigateServiceInterface } from '@sellgar/app/next';

import { AuthenticationRequiredService } from '../../service/authentication-required/authentication-required.service';
import { SignInControllerInterface } from './sign-in-controller.interface';

@Controller()
export class SignInController implements SignInControllerInterface {
  constructor(
    @Inject(NextNavigateServiceInterface) private readonly navigation: NextNavigateServiceInterface,
    @Inject(AuthenticationRequiredService) private readonly authentication: AuthenticationRequiredService,
  ) {}

  async action(): Promise<void> {
    this.authentication.close();
    await this.navigation.to('/sign-in');
  }
}
