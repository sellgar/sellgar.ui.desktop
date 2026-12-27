import type { ControllerArgs, RouteParams, RuntimeController, WithParams } from '@sellgar/app';

import type { CategoriesRoute } from '@library/navigation';

import type { CategoryPageEntity } from './domain/category-page.entity';

export abstract class CategoryControllerInterface implements RuntimeController {
  abstract readonly hasMore: boolean;

  abstract loader(args: ControllerArgs<WithParams<RouteParams<typeof CategoriesRoute>>>): Promise<CategoryPageEntity>;
}
