import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { OrderController } from './controller/order/order.controller';
import { OrderControllerInterface } from './controller/order/order-controller.interface';

export class OrderBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(OrderControllerInterface).to(OrderController).inSingletonScope();
  }
}
