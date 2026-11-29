import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import {
  Controller,
  Inject,
  isHttpException,
  NotificationServiceInterface,
  RevalidateServiceInterface,
} from '@sellgar/app';

import { type OrderEntity, OrderServiceInterface } from '@library/domain';

import { OrderPageEntity } from './domain/order-page.entity';
import { OrderQueryDto } from './dto/order-query.dto';
import { OrderControllerInterface } from './order-controller.interface';

@Controller()
export class OrderController implements OrderControllerInterface {
  private current: OrderEntity | null = null;

  private readonly commands = new Map<string, string>();

  constructor(
    @Inject(OrderServiceInterface) private readonly orders: OrderServiceInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
    @Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface,
  ) {}

  async loader(args: Parameters<OrderControllerInterface['loader']>[0]): Promise<OrderPageEntity> {
    const accessToken = await this.access(args.props.searchParams);

    try {
      this.current = accessToken
        ? await this.orders.getLinked({ externalUuid: args.params.externalUuid, accessToken }, args.signal)
        : await this.orders.get(args.params.externalUuid, args.signal);

      return this.page(this.current, accessToken !== undefined);
    } catch (error) {
      if (!args.signal.aborted && isHttpException(error) && error.status === 404) {
        this.current = null;

        return this.page(null, false);
      }

      throw error;
    }
  }

  async action(args: Parameters<OrderControllerInterface['action']>[0]): Promise<void> {
    try {
      const key = `${args.params.externalUuid}:${this.current?.paymentUuid ?? 'initial'}`;
      const commandId = this.commands.get(key) ?? crypto.randomUUID();

      this.commands.set(key, commandId);
      const accessToken = await this.access(args.props.searchParams);

      this.current = accessToken
        ? await this.orders.payLinked({ externalUuid: args.params.externalUuid, accessToken }, commandId, args.signal)
        : await this.orders.pay(args.params.externalUuid, commandId, args.signal);

      await this.revalidation.revalidate(OrderControllerInterface, { signal: args.signal });
    } catch (error) {
      if (args.signal.aborted) throw error;

      this.notifications.show({
        status: 'destructive',
        placement: 'top-center',
        autoClose: true,
        title: 'Не удалось начать оплату',
        description: 'Обновите состояние заказа и попробуйте ещё раз.',
      });
      throw error;
    }
  }

  private async access(searchParams: Record<string, unknown>): Promise<string | undefined> {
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
