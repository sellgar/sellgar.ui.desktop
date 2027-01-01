export abstract class ConfigInterface {
  abstract getGatewayUrl(): string;

  abstract getPublicGatewayUrl(): string;

  abstract getImageUrl(path: string, source: 's3' | 'external'): string;

  abstract getImageUrlByPath(imagePath: string, source: 's3' | 'external'): string;

  abstract getSocketGatewayUrl(): string;
}
