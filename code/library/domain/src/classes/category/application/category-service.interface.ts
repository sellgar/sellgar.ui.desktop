import type { CategoryTreeEntity } from '../domain/category-tree.entity';

export abstract class CategoryServiceInterface {
  abstract getTree(signal?: AbortSignal): Promise<CategoryTreeEntity>;
}
