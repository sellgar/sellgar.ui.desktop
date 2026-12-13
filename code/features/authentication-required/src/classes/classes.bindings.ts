import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { AuthenticationRequiredServiceInterface } from '../authentication-required-service.interface';
import { SignInController } from './controller/sign-in/sign-in.controller';
import { SignInControllerInterface } from './controller/sign-in/sign-in-controller.interface';
import { AuthenticationRequiredService } from './service/authentication-required/authentication-required.service';

export class AuthenticationRequiredBindings implements BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(AuthenticationRequiredService).toSelf().inSingletonScope();
    registry.bind(AuthenticationRequiredServiceInterface).toService(AuthenticationRequiredService);
    registry.bind(SignInControllerInterface).to(SignInController).inSingletonScope();
  }
}
