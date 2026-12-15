import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CartController } from './controller/cart/cart.controller';
import { CartControllerInterface } from './controller/cart/cart-controller.interface';
import { CartQuantityController } from './controller/quantity/cart-quantity.controller';
import { CartQuantityControllerInterface } from './controller/quantity/cart-quantity-controller.interface';

export class CartBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CartControllerInterface).to(CartController).inSingletonScope();
    registry.bind(CartQuantityControllerInterface).to(CartQuantityController).inSingletonScope();
  }
}
