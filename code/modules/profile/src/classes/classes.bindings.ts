import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { ProfileController } from './controller/profile/profile.controller';
import { ProfileControllerInterface } from './controller/profile/profile-controller.interface';

export class ProfileBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(ProfileControllerInterface).to(ProfileController);
  }
}
