import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { HttpClientBinding } from '../infrastructure/http-client/http-client.binding.ts';
import { AuthenticationBinding } from './authentication/authentication.binding';
import { CartBinding } from './cart/cart.binding.ts';
import { CategoryBinding } from './category/category.binding';
import { OrderBinding } from './order/order.binding.ts';
import { ProfileBinding } from './profile/profile.binding';
import { ReceivingBinding } from './receiving/receiving.binding';
import { StoreBinding } from './store/store.binding.ts';

export class DomainBinding extends BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    new HttpClientBinding().register(registry);
    new StoreBinding().register(registry);
    new CategoryBinding().register(registry);
    new ProfileBinding().register(registry);
    new AuthenticationBinding().register(registry);
    new CartBinding().register(registry);
    new OrderBinding().register(registry);
    new ReceivingBinding().register(registry);
  }
}
