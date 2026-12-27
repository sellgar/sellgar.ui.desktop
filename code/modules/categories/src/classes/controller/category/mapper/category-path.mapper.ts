import { type CategoryNodeEntity, CategoryPathItemEntity } from '@library/domain';

import type { CategoryPageEntity } from '../domain/category-page.entity';

export class CategoryPathMapper {
  static resolve(roots: CategoryNodeEntity[], path: readonly string[]): CategoryPageEntity {
    let nodes = roots;
    const breadcrumbs: CategoryPathItemEntity[] = [];

    for (const code of path) {
      const category = nodes.find((node) => node.code === code);

      if (!category) return { found: false, isLeaf: false, breadcrumbs: [], nodes: [], offers: [] };

      breadcrumbs.push(
        Object.assign(new CategoryPathItemEntity(), {
          uuid: category.uuid,
          code: category.code,
          name: category.name,
        }),
      );
      nodes = category.children;
    }

    return { found: true, isLeaf: breadcrumbs.length > 0 && nodes.length === 0, breadcrumbs, nodes, offers: [] };
  }
}
