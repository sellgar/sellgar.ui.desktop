import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import {
  Controller,
  Inject,
  NotificationServiceInterface,
  RevalidateServiceInterface,
  RouteQueryServiceInterface,
  UserRequestServiceInterface,
} from '@sellgar/app';

import { OrderServiceInterface } from '@library/domain';

import { OrderQueryDto } from '../order/dto/order-query.dto';
import { OrderControllerInterface } from '../order/order-controller.interface';
import { OrderCancellationControllerInterface } from './order-cancellation-controller.interface';

@Controller()
export class OrderCancellationController implements OrderCancellationControllerInterface {
  private readonly commands = new Map<string, string>();

  constructor(
    @Inject(OrderServiceInterface) private readonly orders: OrderServiceInterface,
    @Inject(UserRequestServiceInterface) private readonly requests: UserRequestServiceInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
    @Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface,
    @Inject(RouteQueryServiceInterface) private readonly query: Pick<RouteQueryServiceInterface, 'current'>,
  ) {}

  async action(args: Parameters<OrderCancellationControllerInterface['action']>[0]): Promise<void> {
    const confirmed = await this.requests.confirm({
      title: 'Отменить заказ?',
      description: 'Резерв товаров будет снят. Для новой покупки нужно будет оформить заказ заново.',
      applyText: 'Отменить заказ',
      cancelText: 'Оставить заказ',
      status: 'destructive',
    });

    if (!confirmed) return;

    try {
      args.signal.throwIfAborted();
      const query = plainToInstance(OrderQueryDto, this.query.current(), { excludeExtraneousValues: true });

      await validateOrReject(query);
      const key = `${args.params.externalUuid}:${args.payload}`;
      const commandId = this.commands.get(key) ?? crypto.randomUUID();

      this.commands.set(key, commandId);
      const input = { commandId, expectedVersion: args.payload };

      if (query.access)
        await this.orders.cancelLinked(
          { externalUuid: args.params.externalUuid, accessToken: query.access },
          input,
          args.signal,
        );
      else await this.orders.cancel(args.params.externalUuid, input, args.signal);

      await this.revalidation.revalidate(OrderControllerInterface, { signal: args.signal });
    } catch (error) {
      if (args.signal.aborted) throw error;

      this.notifications.show({
        status: 'destructive',
        placement: 'top-center',
        autoClose: true,
        title: 'Не удалось отменить заказ',
        description: 'Обновите состояние заказа. Во время обработки оплаты отмена недоступна.',
      });
      throw error;
    }
  }
}
