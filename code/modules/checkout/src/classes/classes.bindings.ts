import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { CheckoutController } from './controller/checkout/checkout.controller';
import { CheckoutControllerInterface } from './controller/checkout/checkout-controller.interface';

export class CheckoutBindings extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(CheckoutControllerInterface).to(CheckoutController).inSingletonScope();
  }
}
