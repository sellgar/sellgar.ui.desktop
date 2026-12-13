import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { SignInController } from './controller/sign-in/sign-in.controller';
import { SignInControllerInterface } from './controller/sign-in/sign-in-controller.interface';

export class SignInBindings implements BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(SignInControllerInterface).to(SignInController).inSingletonScope();
  }
}
