import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { ConfigBinding } from '../infrastructure/config/config.binding.ts';
import { DeviceServiceInterface } from '../infrastructure/device/device-service.interface.ts';
import { HttpClientBinding } from '../infrastructure/http-client/http-client.binding.ts';
import { AuthenticationBinding } from './authentication/authentication.binding';
import { CartBinding } from './cart/cart.binding.ts';
import { OrderBinding } from './order/order.binding.ts';
import { StoreBinding } from './store/store.binding.ts';

export class DomainBinding extends BindingModuleInterface {
  constructor(
    private readonly gatewayUrl: string,
    private readonly device: DeviceServiceInterface,
    private readonly socketGatewayUrl: string,
    private readonly sessionHeaders: Readonly<Record<string, string>> = {},
    private readonly publicGatewayUrl: string = gatewayUrl,
    private readonly cdnImagesUrl?: string,
  ) {
    super();
  }

  register(registry: BindingRegistryInterface): void {
    registry.bind(DeviceServiceInterface).toConstantValue(this.device);
    new ConfigBinding(this.gatewayUrl, this.socketGatewayUrl, this.publicGatewayUrl, this.cdnImagesUrl).register(
      registry,
    );
    new HttpClientBinding(this.sessionHeaders).register(registry);
    new StoreBinding().register(registry);
    new AuthenticationBinding().register(registry);
    new CartBinding().register(registry);
    new OrderBinding().register(registry);
  }
}
