import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { OrderService } from './application/order.service.ts';
import { OrderServiceInterface } from './application/order-service.interface.ts';
import { OrderGateway } from './data/gateway/order.gateway.ts';
import { OrderGatewayInterface } from './data/gateway/order-gateway.interface.ts';

export class OrderBinding extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(OrderServiceInterface).to(OrderService);
    registry.bind(OrderGatewayInterface).to(OrderGateway);
  }
}
