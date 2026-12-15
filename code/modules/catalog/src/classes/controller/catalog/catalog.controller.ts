import { CollectorInterface, Controller, Inject, InjectCollector, RouteQueryServiceInterface } from '@sellgar/app';

import { StoreOfferEntity, StoreServiceInterface } from '@library/domain';

import { CatalogControllerInterface } from './catalog-controller.interface.ts';
import { CatalogQuery } from './query/catalog.query.ts';

const PAGE_LIMIT = 50;

@Controller()
export class CatalogController implements CatalogControllerInterface {
  constructor(
    @Inject(StoreServiceInterface) private readonly storeService: StoreServiceInterface,
    @Inject(RouteQueryServiceInterface) private readonly query: RouteQueryServiceInterface,
    @InjectCollector('offers')
    private readonly collector: CollectorInterface<StoreOfferEntity, { nextToken: string | null }>,
  ) {}

  get hasMore(): boolean {
    return this.collector.state.get('nextToken') !== null;
  }

  async loader(args: Parameters<CatalogControllerInterface['loader']>[0]): Promise<StoreOfferEntity[]> {
    const query = this.query.get(CatalogQuery);

    return this.collector.execute(async (collection, state) => {
      const nextToken = state.get('nextToken');

      if (nextToken === null) return collection.append([]);

      const page = await this.storeService.getAll({ ...query, limit: PAGE_LIMIT, nextToken }, args.signal);

      state.set('nextToken', page.meta.nextToken);

      return collection.append(page.items);
    });
  }
}
