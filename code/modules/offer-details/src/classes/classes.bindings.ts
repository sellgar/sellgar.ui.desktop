import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { OfferCartController } from './controller/cart/offer-cart.controller';
import { OfferCartControllerInterface } from './controller/cart/offer-cart-controller.interface';
import { OfferDetailsController } from './controller/offer-details/offer-details.controller';
import { OfferDetailsControllerInterface } from './controller/offer-details/offer-details-controller.interface';

export class OfferDetailsBindings implements BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    registry.bind(OfferCartControllerInterface).to(OfferCartController).inSingletonScope();
    registry.bind(OfferDetailsControllerInterface).to(OfferDetailsController).inSingletonScope();
  }
}
