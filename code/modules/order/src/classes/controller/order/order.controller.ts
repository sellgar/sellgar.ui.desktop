import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import {
  Controller,
  Inject,
  isHttpException,
  NotificationServiceInterface,
  RevalidateServiceInterface,
  RouteQueryServiceInterface,
} from '@sellgar/app';

import { type OrderEntity, OrderServiceInterface } from '@library/domain';

import { OrderPageEntity } from './domain/order-page.entity';
import { OrderQueryDto } from './dto/order-query.dto';
import { OrderControllerInterface } from './order-controller.interface';

@Controller()
export class OrderController implements OrderControllerInterface {
  private readonly commands = new Map<string, string>();

  constructor(
    @Inject(OrderServiceInterface) private readonly orders: OrderServiceInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
    @Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface,
    @Inject(RouteQueryServiceInterface) private readonly query: Pick<RouteQueryServiceInterface, 'current'>,
  ) {}

  async loader(args: Parameters<OrderControllerInterface['loader']>[0]): Promise<OrderPageEntity> {
    const accessToken = await this.access(this.query.current());

    try {
      const order = accessToken
        ? await this.orders.getLinked({ externalUuid: args.params.externalUuid, accessToken }, args.signal)
        : await this.orders.get(args.params.externalUuid, args.signal);

      return this.page(order, accessToken !== undefined);
    } catch (error) {
      if (!args.signal.aborted && isHttpException(error) && error.status === 404) {
        return this.page(null, false);
      }

      throw error;
    }
  }

  async action(args: Parameters<OrderControllerInterface['action']>[0]): Promise<void> {
    try {
      const key = `${args.params.externalUuid}:${args.payload}`;
      const commandId = this.commands.get(key) ?? crypto.randomUUID();

      this.commands.set(key, commandId);
      const accessToken = await this.access(this.query.current());
      const input = { commandId, expectedVersion: args.payload };

      if (accessToken)
        await this.orders.payLinked({ externalUuid: args.params.externalUuid, accessToken }, input, args.signal);
      else await this.orders.pay(args.params.externalUuid, input, args.signal);

      await this.revalidation.revalidate(OrderControllerInterface, { signal: args.signal });
    } catch (error) {
      if (args.signal.aborted) throw error;

      const changed = isHttpException(error) && error.status === 409;

      if (changed) await this.revalidation.revalidate(OrderControllerInterface, { signal: args.signal });

      this.notifications.show({
        status: 'destructive',
        placement: 'top-center',
        autoClose: true,
        title: 'Не удалось начать оплату',
        description: changed
          ? 'Состояние заказа изменилось. Проверьте актуальный состав и сумму перед оплатой.'
          : 'Обновите состояние заказа и попробуйте ещё раз.',
      });
      throw error;
    }
  }

  private async access(searchParams: Readonly<Record<string, unknown>>): Promise<string | undefined> {
    const query = plainToInstance(OrderQueryDto, searchParams, { excludeExtraneousValues: true });

    await validateOrReject(query);

    return query.access;
  }

  private async page(order: OrderEntity | null, hasPersonalLink: boolean): Promise<OrderPageEntity> {
    const page = plainToInstance(OrderPageEntity, { order, hasPersonalLink });

    await validateOrReject(page);

    return structuredClone(page);
  }
}
