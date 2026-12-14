import { Inject, Injectable } from '@sellgar/app';
import { ApplicationRequestInterface } from '@sellgar/app/next';

import { HttpSessionContextInterface } from '@library/domain';

@Injectable()
export class ServerHttpContext implements HttpSessionContextInterface {
  constructor(@Inject(ApplicationRequestInterface) private readonly request: ApplicationRequestInterface) {}

  getHeaders(): Readonly<Record<string, string>> {
    if (!this.request.server) return {};

    return {
      cookie: this.request.headers.cookie ?? '',
      'user-agent': this.request.headers['user-agent'] ?? '',
    };
  }
}
