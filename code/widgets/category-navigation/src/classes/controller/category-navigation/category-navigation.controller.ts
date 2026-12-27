import { Controller, Inject } from '@sellgar/app';

import { CategoryNodeEntity, CategoryServiceInterface } from '@library/domain';

import { CategoryNavigationControllerInterface } from './category-navigation-controller.interface';
import type { CategoryNavigationResultEntity } from './domain/category-navigation-result.entity';

@Controller()
export class CategoryNavigationController extends CategoryNavigationControllerInterface {
  constructor(@Inject(CategoryServiceInterface) private readonly categories: CategoryServiceInterface) {
    super();
  }

  async loader(
    args: Parameters<CategoryNavigationControllerInterface['loader']>[0],
  ): Promise<CategoryNavigationResultEntity> {
    const tree = await this.categories.getTree(args.signal);
    const path = args.props.path;
    let nodes = tree.nodes;
    let parent: CategoryNodeEntity | null = null;

    for (const [index, code] of path.entries()) {
      const current = nodes.find((node) => node.code === code);

      if (!current) break;

      if (index === path.length - 1) {
        return {
          parent,
          current,
          siblings: nodes.filter((node) => node.uuid !== current.uuid),
          parentPath: path.slice(0, -1),
        };
      }

      parent = current;
      nodes = current.children;
    }

    return { parent: null, current: null, siblings: [], parentPath: [] };
  }
}
