import { Inject, Injectable } from '@sellgar/app';
import { ApplicationRequestInterface } from '@sellgar/app/next';

import { Config, ConfigInterface } from '@library/domain';

import { StorefrontConfigState } from './storefront-config.state';

@Injectable()
export class StorefrontConfigService implements ConfigInterface {
  constructor(
    @Inject(StorefrontConfigState) private readonly state: StorefrontConfigState,
    @Inject(ApplicationRequestInterface) private readonly request: ApplicationRequestInterface,
  ) {}

  getGatewayUrl(): string {
    return this.request.server
      ? (process.env.CLIENT_GATEWAY_URL ?? this.getPublicGatewayUrl())
      : this.getPublicGatewayUrl();
  }

  getPublicGatewayUrl(): string {
    return this.state.getSnapshot().clientGatewayUrl;
  }

  getSocketGatewayUrl(): string {
    return this.state.getSnapshot().socketGatewayUrl;
  }

  getImageUrlByPath(path: string, source: 's3' | 'external'): string {
    return this.getImageUrl(path, source);
  }

  getImageUrl(path: string, source: 's3' | 'external'): string {
    const config = new Config(
      this.getGatewayUrl(),
      this.getSocketGatewayUrl(),
      this.getPublicGatewayUrl(),
      this.state.getSnapshot().cdnImagesUrl,
    );
    return config.getImageUrl(path, source);
  }
}
