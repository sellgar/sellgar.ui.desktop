import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CartQuantityController } from './controller/quantity/cart-quantity.controller';
import { CartQuantityControllerInterface } from './controller/quantity/cart-quantity-controller.interface';

export class CartCommandsBindings implements BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CartQuantityControllerInterface).to(CartQuantityController).inSingletonScope();
  }
}
