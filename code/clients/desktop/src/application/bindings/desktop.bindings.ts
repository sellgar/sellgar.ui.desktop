import { BindingModuleInterface, type BindingRegistryInterface } from '@sellgar/app';

import { ConfigInterface, DeviceServiceInterface, DomainBinding, HttpSessionContextInterface } from '@library/domain';

import { StorefrontConfigService } from '../config/storefront-config.service';
import { StorefrontConfigState } from '../config/storefront-config.state';
import { BrowserDeviceService } from '../device/browser-device.service';
import { ServerHttpContext } from '../http/server-http-context';

export class DesktopBindings implements BindingModuleInterface {
  register(registry: BindingRegistryInterface): void {
    new DomainBinding().register(registry);
    registry.bind(ConfigInterface).to(StorefrontConfigService);
    registry.bind(DeviceServiceInterface).to(BrowserDeviceService);
    registry.bind(HttpSessionContextInterface).to(ServerHttpContext);
    registry.bind(StorefrontConfigState).toSelf().inSingletonScope();
  }
}
