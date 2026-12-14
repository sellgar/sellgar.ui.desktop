import { Injectable } from '@sellgar/app';
import { ApplicationStateInterface } from '@sellgar/app/next';

import { parseStorefrontConfig, readStorefrontConfig, type StorefrontConfig } from './storefront-config';

@Injectable()
export class StorefrontConfigState extends ApplicationStateInterface<StorefrontConfig> {
  static readonly key = 'storefrontConfig';

  static deserialize = parseStorefrontConfig;

  constructor(private config: StorefrontConfig = readStorefrontConfig()) {
    super();
  }

  getSnapshot = () => this.config;

  subscribe = () => () => {};

  hydrate(snapshot: StorefrontConfig): void {
    this.config = snapshot;
  }

  serialize(): StorefrontConfig {
    return this.config;
  }
}
