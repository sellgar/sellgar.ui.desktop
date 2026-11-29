import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CartController } from './controller/cart/cart.controller';
import { CartControllerInterface } from './controller/cart/cart-controller.interface';
import { CartSelectionController } from './controller/selection/cart-selection.controller';
import { CartSelectionControllerInterface } from './controller/selection/cart-selection-controller.interface';

export class CartBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CartControllerInterface).to(CartController).inSingletonScope();
    registry.bind(CartSelectionControllerInterface).to(CartSelectionController).inSingletonScope();
  }
}
