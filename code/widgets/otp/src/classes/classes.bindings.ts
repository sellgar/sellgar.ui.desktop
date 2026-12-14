import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { ConfirmationController } from './controller/confirmation/confirmation.controller';
import { ConfirmationControllerInterface } from './controller/confirmation/confirmation-controller.interface';

export class OtpBindings implements BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(ConfirmationControllerInterface).to(ConfirmationController).inSingletonScope();
  }
}
