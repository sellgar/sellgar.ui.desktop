import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { ProfileService } from './application/profile.service';
import { ProfileServiceInterface } from './application/profile-service.interface';
import { ProfileGateway } from './data/gateway/profile.gateway';
import { ProfileGatewayInterface } from './data/gateway/profile-gateway.interface';

export class ProfileBinding extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(ProfileGatewayInterface).to(ProfileGateway);
    registry.bind(ProfileServiceInterface).to(ProfileService);
  }
}
