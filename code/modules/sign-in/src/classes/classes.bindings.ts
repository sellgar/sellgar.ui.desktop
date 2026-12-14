import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { AuthenticationController } from './controller/authentication/authentication.controller';
import { AuthenticationControllerInterface } from './controller/authentication/authentication-controller.interface';
import { SignInController } from './controller/sign-in/sign-in.controller';
import { SignInControllerInterface } from './controller/sign-in/sign-in-controller.interface';
import { SignInFlowService } from './service/sign-in-flow/sign-in-flow.service';
import { SignInFlowServiceInterface } from './service/sign-in-flow/sign-in-flow-service.interface';

export class SignInBindings implements BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(AuthenticationControllerInterface).to(AuthenticationController).inSingletonScope();
    registry.bind(SignInFlowServiceInterface).to(SignInFlowService).inSingletonScope();
    registry.bind(SignInControllerInterface).to(SignInController).inSingletonScope();
  }
}
