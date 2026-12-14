import { instanceToPlain, plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Controller, Inject, RouteQueryServiceInterface } from '@sellgar/app';

import { StoreServiceInterface } from '@library/domain';

import { CatalogControllerInterface } from './catalog-controller.interface.ts';
import { CatalogResultEntity } from './domain/catalog-result.entity.ts';
import { CatalogQueryDto } from './dto/catalog-query.dto.ts';

@Controller()
export class CatalogController implements CatalogControllerInterface {
  constructor(
    @Inject(StoreServiceInterface) private readonly storeService: StoreServiceInterface,
    @Inject(RouteQueryServiceInterface) private readonly query: Pick<RouteQueryServiceInterface, 'current'>,
  ) {}

  async loader(args: Parameters<CatalogControllerInterface['loader']>[0]): Promise<CatalogResultEntity> {
    const query = plainToInstance(CatalogQueryDto, this.query.current(), { excludeExtraneousValues: true });

    await validateOrReject(query);
    const brandFiltered = query.brandCode !== undefined;
    const categoryFiltered = query.categoryUuid !== undefined;

    const result = await this.storeService.getAll(query.brandCode, query.categoryUuid, args.signal);

    return this.toResult({ products: result.items, brandFiltered, categoryFiltered });
  }

  private async toResult(value: CatalogResultEntity): Promise<CatalogResultEntity> {
    const result = plainToInstance(CatalogResultEntity, value);

    await validateOrReject(result);

    return instanceToPlain(result) as CatalogResultEntity;
  }
}
