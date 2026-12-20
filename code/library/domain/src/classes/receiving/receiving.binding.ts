import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { ReceivingService } from './application/receiving.service';
import { ReceivingServiceInterface } from './application/receiving-service.interface';
import { ReceivingGateway } from './data/gateway/receiving.gateway';
import { ReceivingGatewayInterface } from './data/gateway/receiving-gateway.interface';

export class ReceivingBinding extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(ReceivingGatewayInterface).to(ReceivingGateway);
    registry.bind(ReceivingServiceInterface).to(ReceivingService);
  }
}
