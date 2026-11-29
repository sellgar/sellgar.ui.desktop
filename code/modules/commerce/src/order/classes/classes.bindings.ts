import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { OrderCancellationController } from './controller/cancellation/order-cancellation.controller';
import { OrderCancellationControllerInterface } from './controller/cancellation/order-cancellation-controller.interface';
import { OrderController } from './controller/order/order.controller';
import { OrderControllerInterface } from './controller/order/order-controller.interface';

export class OrderBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(OrderCancellationControllerInterface).to(OrderCancellationController).inSingletonScope();
    registry.bind(OrderControllerInterface).to(OrderController).inSingletonScope();
  }
}
