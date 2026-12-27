import type { CategoryTreeEntity } from '../../domain/category-tree.entity';

export abstract class CategoryGatewayInterface {
  abstract getTree(signal?: AbortSignal): Promise<CategoryTreeEntity>;
}
