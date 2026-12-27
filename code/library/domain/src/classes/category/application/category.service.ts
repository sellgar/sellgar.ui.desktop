import { Inject, Injectable } from '@sellgar/app';

import { CategoryGatewayInterface } from '../data/gateway/category-gateway.interface';
import type { CategoryTreeEntity } from '../domain/category-tree.entity';
import { CategoryServiceInterface } from './category-service.interface';

@Injectable()
export class CategoryService implements CategoryServiceInterface {
  constructor(@Inject(CategoryGatewayInterface) private readonly gateway: CategoryGatewayInterface) {}

  getTree(signal?: AbortSignal): Promise<CategoryTreeEntity> {
    return this.gateway.getTree(signal);
  }
}
