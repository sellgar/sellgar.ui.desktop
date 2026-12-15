import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { UserController } from './controller/user/user.controller';
import { UserControllerInterface } from './controller/user/user-controller.interface';

export class UserBindings implements BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(UserControllerInterface).to(UserController);
  }
}
