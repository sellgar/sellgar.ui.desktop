import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Inject, Injectable, RequestExecutorInterface } from '@sellgar/app';

import { resolveGatewayUrl } from '@library/domain/gateway-url';

import { ConfigInterface } from '../../../../infrastructure/config/config.interface';
import { HttpClientInterface } from '../../../../infrastructure/http-client/http-client.interface';
import { CategoryTreeEntity } from '../../domain/category-tree.entity';
import { CategoryGatewayInterface } from './category-gateway.interface';

@Injectable()
export class CategoryGateway implements CategoryGatewayInterface {
  constructor(
    @Inject(ConfigInterface) private readonly config: ConfigInterface,
    @Inject(HttpClientInterface) private readonly httpClient: HttpClientInterface,
    @Inject(RequestExecutorInterface) private readonly executor: RequestExecutorInterface,
  ) {}

  async getTree(signal?: AbortSignal): Promise<CategoryTreeEntity> {
    const response = await this.executor.run({ scope: 'categories:tree' }, (request) =>
      this.httpClient.get(
        resolveGatewayUrl('/v1/categories', this.config.getGatewayUrl()),
        signal ? AbortSignal.any([signal, request.signal]) : request.signal,
      ),
    );
    const tree = plainToInstance(CategoryTreeEntity, response, { excludeExtraneousValues: true });

    await validateOrReject(tree);
    const pending = [...tree.nodes];

    while (pending.length > 0) {
      const node = pending.pop()!;

      for (const image of node.images) image.imageUrl = this.config.getImageUrl(image.path, image.source);
      pending.push(...node.children);
    }

    return tree;
  }
}
