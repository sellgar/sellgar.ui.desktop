import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CreateOrderController } from './controller/create-order/create-order.controller';
import { CreateOrderControllerInterface } from './controller/create-order/create-order-controller.interface';

export class CartBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CreateOrderControllerInterface).to(CreateOrderController).inSingletonScope();
  }
}
