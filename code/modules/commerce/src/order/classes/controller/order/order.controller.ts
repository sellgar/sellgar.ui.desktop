import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Controller, Inject, isHttpException, NotificationServiceInterface } from '@sellgar/app';

import { type OrderEntity, OrderServiceInterface } from '@library/domain';

import { CommerceNavigationInterface } from '../../../../infrastructure/commerce-navigation.interface';
import { OrderPageEntity } from './domain/order-page.entity';
import { OrderControllerInterface } from './order-controller.interface';

@Controller()
export class OrderController implements OrderControllerInterface {
  private current: OrderEntity | null = null;

  private readonly commands = new Map<string, string>();

  constructor(
    @Inject(OrderServiceInterface) private readonly orders: OrderServiceInterface,
    @Inject(CommerceNavigationInterface) private readonly navigation: CommerceNavigationInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {}

  async loader(args: Parameters<OrderControllerInterface['loader']>[0]): Promise<OrderPageEntity> {
    const accessToken = this.navigation.getAccessToken();

    try {
      this.current = accessToken
        ? await this.orders.getLinked({ orderUuid: args.params.uuid, accessToken }, args.signal)
        : await this.orders.get(args.params.uuid, args.signal);

      return this.page(this.current, accessToken !== null);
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
      const key = `${args.params.uuid}:${this.current?.paymentUuid ?? 'initial'}`;
      const commandId = this.commands.get(key) ?? crypto.randomUUID();

      this.commands.set(key, commandId);
      const accessToken = this.navigation.getAccessToken();

      this.current = accessToken
        ? await this.orders.payLinked({ orderUuid: args.params.uuid, accessToken }, commandId, args.signal)
        : await this.orders.pay(args.params.uuid, commandId, args.signal);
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

  observe(revalidate: () => Promise<unknown>): () => void {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const update = async () => {
      try {
        await revalidate();
      } catch {
        /* Framework retains the load error and retry action. */
      }
      if (
        !stopped &&
        this.current &&
        ['confirming', 'rejecting', 'ready', 'processing', 'expiring'].includes(this.current.status)
      )
        timer = setTimeout(() => {
          void update();
        }, 3000);
    };

    void update();

    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }

  private async page(order: OrderEntity | null, hasPersonalLink: boolean): Promise<OrderPageEntity> {
    const page = plainToInstance(OrderPageEntity, { order, hasPersonalLink });

    await validateOrReject(page);

    return structuredClone(page);
  }

  async copyLink(orderUuid: string): Promise<void> {
    try {
      await this.navigation.copyOrderLink(orderUuid);
      this.notifications.show({
        status: 'success',
        placement: 'top-center',
        autoClose: true,
        title: 'Ссылка скопирована',
        description: 'Сохраните её: по ней можно вернуться к заказу.',
      });
    } catch {
      this.notifications.show({
        status: 'destructive',
        placement: 'top-center',
        autoClose: true,
        title: 'Не удалось скопировать ссылку',
        description: 'Скопируйте адрес страницы из браузера.',
      });
    }
  }
}
