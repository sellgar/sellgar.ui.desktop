import { instanceToPlain, plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Controller, Inject, isHttpException } from '@sellgar/app';

import { StoreServiceInterface } from '@library/domain';

import { OfferDetailsResultEntity } from './domain/offer-details-result.entity.ts';
import { OfferDetailsControllerInterface } from './offer-details-controller.interface.ts';

@Controller()
export class OfferDetailsController implements OfferDetailsControllerInterface {
  constructor(@Inject(StoreServiceInterface) private readonly storeService: StoreServiceInterface) {}

  async loader(args: Parameters<OfferDetailsControllerInterface['loader']>[0]): Promise<OfferDetailsResultEntity> {
    if (typeof args.params.uuid !== 'string') throw new Error('Не задан идентификатор предложения');

    try {
      const result = await this.storeService.findOfferByUuid(args.params.uuid, args.signal);

      return this.toResult({
        offer: result.offer,
        siblingOffers: result.siblingOffers,
        categories: result.categories,
      });
    } catch (error) {
      if (args.signal?.aborted) throw error;

      if (isHttpException(error) && error.status === 404) {
        return this.toResult({ offer: null, siblingOffers: [], categories: [] });
      }

      throw error;
    }
  }

  private async toResult(value: OfferDetailsResultEntity): Promise<OfferDetailsResultEntity> {
    const result = plainToInstance(OfferDetailsResultEntity, value);

    await validateOrReject(result);

    return instanceToPlain(result) as OfferDetailsResultEntity;
  }
}
