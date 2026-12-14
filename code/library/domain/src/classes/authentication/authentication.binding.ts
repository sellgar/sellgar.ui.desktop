import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { AuthenticationService } from './application/authentication.service';
import { AuthenticationServiceInterface } from './application/authentication-service.interface';
import { AuthenticationGateway } from './data/gateway/authentication.gateway';
import { AuthenticationGatewayInterface } from './data/gateway/authentication-gateway.interface';

export class AuthenticationBinding extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(AuthenticationServiceInterface).to(AuthenticationService);
    registry.bind(AuthenticationGatewayInterface).to(AuthenticationGateway);
  }
}
