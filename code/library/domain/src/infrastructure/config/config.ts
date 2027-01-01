import { ConfigInterface } from './config.interface.ts';
import { resolveGatewayUrl } from './gateway-url.ts';

export class Config implements ConfigInterface {
  constructor(
    private readonly gatewayUrl: string,
    private readonly socketGatewayUrl: string,
    private readonly publicGatewayUrl: string = gatewayUrl,
    private readonly cdnImagesUrl?: string,
  ) {}

  getSocketGatewayUrl(): string {
    return this.socketGatewayUrl;
  }

  getPublicGatewayUrl(): string {
    return this.publicGatewayUrl;
  }

  getImageUrl(path: string, source: 's3' | 'external'): string {
    if (source === 'external') {
      const url = new URL(path);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password)
        throw new Error('Invalid external image URL');
      return url.toString();
    }
    if (
      source !== 's3' ||
      !/^(?!.*(?:^|\/)\.{1,2}(?:\/|$))(?:images|files)\/[a-zA-Z0-9_.-]+(?:\/[a-zA-Z0-9_.-]+)*$/.test(path)
    )
      throw new Error('Invalid S3 image path');
    return this.cdnImagesUrl
      ? resolveGatewayUrl(path, this.cdnImagesUrl.replace(/\/images\/?$/, '/files/')).toString()
      : resolveGatewayUrl('/v1/files/content/' + path, this.publicGatewayUrl).toString();
  }

  getImageUrlByPath(imagePath: string, source: 's3' | 'external'): string {
    return this.getImageUrl(imagePath, source);
  }

  getGatewayUrl(): string {
    return this.gatewayUrl;
  }
}
