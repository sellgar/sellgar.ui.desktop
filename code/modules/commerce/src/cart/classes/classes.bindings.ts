import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CartController } from './controller/cart/cart.controller';
import { CartControllerInterface } from './controller/cart/cart-controller.interface';

export class CartBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CartControllerInterface).to(CartController).inSingletonScope();
  }
}
