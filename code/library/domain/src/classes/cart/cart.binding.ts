import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { SocketIOBindings } from '@library/socket-io';

import { CartService } from './application/cart.service.ts';
import { CartServiceInterface } from './application/cart-service.interface.ts';
import { CartGateway } from './data/gateway/cart.gateway.ts';
import { CartEventsGateway } from './data/gateway/cart-events.gateway.ts';
import { CartEventsGatewayInterface } from './data/gateway/cart-events-gateway.interface.ts';
import { CartGatewayInterface } from './data/gateway/cart-gateway.interface.ts';

export class CartBinding extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    new SocketIOBindings().register(registry);
    registry.bind(CartEventsGatewayInterface).to(CartEventsGateway).inSingletonScope();
    registry.bind(CartServiceInterface).to(CartService);
    registry.bind(CartGatewayInterface).to(CartGateway);
  }
}
