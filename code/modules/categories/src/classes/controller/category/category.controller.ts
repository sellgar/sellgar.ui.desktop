import { CollectorInterface, Controller, Inject, InjectCollector, RouteQueryServiceInterface } from '@sellgar/app';

import { CategoryServiceInterface, StoreOfferEntity, StoreServiceInterface } from '@library/domain';

import { CategoryControllerInterface } from './category-controller.interface';
import { CategoryPathMapper } from './mapper/category-path.mapper';
import { CategoryQuery } from './query/category.query';

const PAGE_LIMIT = 50;

@Controller()
export class CategoryController implements CategoryControllerInterface {
  constructor(
    @Inject(CategoryServiceInterface) private readonly categories: CategoryServiceInterface,
    @Inject(StoreServiceInterface) private readonly offers: StoreServiceInterface,
    @Inject(RouteQueryServiceInterface) private readonly query: RouteQueryServiceInterface,
    @InjectCollector('offers')
    private readonly collector: CollectorInterface<StoreOfferEntity, { nextToken: string | null }>,
  ) {}

  get hasMore(): boolean {
    return this.collector.state.get('nextToken') !== null;
  }

  async loader(args: Parameters<CategoryControllerInterface['loader']>[0]) {
    const query = this.query.get(CategoryQuery);
    const tree = await this.categories.getTree(args.signal);
    const result = CategoryPathMapper.resolve(tree.nodes, args.params.path);

    if (!result.isLeaf) return result;

    const categoryUuid = result.breadcrumbs.at(-1)?.uuid;

    result.offers = await this.collector.execute(async (collection, state) => {
      const nextToken = state.get('nextToken');

      if (nextToken === null) return collection.append([]);

      const page = await this.offers.getAll({ ...query, categoryUuid, limit: PAGE_LIMIT, nextToken }, args.signal);

      state.set('nextToken', page.meta.nextToken);

      return collection.append(page.items);
    });

    return result;
  }
}
