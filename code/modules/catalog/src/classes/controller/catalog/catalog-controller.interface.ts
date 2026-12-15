import type { ControllerArgs, RuntimeController } from '@sellgar/app';

import type { StoreOfferEntity } from '@library/domain';

export abstract class CatalogControllerInterface implements RuntimeController {
  abstract readonly hasMore: boolean;

  abstract loader(args: ControllerArgs): Promise<StoreOfferEntity[]>;
}
