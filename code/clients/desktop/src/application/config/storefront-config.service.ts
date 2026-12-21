import { Inject, Injectable } from '@sellgar/app';
import { ApplicationRequestInterface } from '@sellgar/app/next';

import { ConfigInterface } from '@library/domain';
import { resolveGatewayUrl } from '@library/domain/gateway-url';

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

  getImageUrlByPath(imagePath: string): string {
    const { cdnImagesUrl } = this.state.getSnapshot();

    return cdnImagesUrl
      ? new URL(imagePath, cdnImagesUrl).toString()
      : resolveGatewayUrl(imagePath.replace(/^\/images\//, '/v1/files/'), this.getPublicGatewayUrl()).toString();
  }

  getImageUrl(imageUuid: string, imageUrl?: string): string {
    const { cdnImagesUrl } = this.state.getSnapshot();

    return cdnImagesUrl
      ? resolveGatewayUrl(encodeURIComponent(imageUuid), cdnImagesUrl).toString()
      : resolveGatewayUrl(
          imageUrl ?? `/v1/files/${encodeURIComponent(imageUuid)}`,
          this.getPublicGatewayUrl(),
        ).toString();
  }
}
