import { isEmail } from 'class-validator';

import { Controller, Inject, NotificationServiceInterface } from '@sellgar/app';

import { type OrderEntity, OrderServiceInterface } from '@library/domain';

import { CommerceNavigationInterface } from '../../../../infrastructure/commerce-navigation.interface';
import { CheckoutControllerInterface } from './checkout-controller.interface';

@Controller()
export class CheckoutController implements CheckoutControllerInterface {
  private commandId = crypto.randomUUID();

  private email: string | null = null;

  constructor(
    @Inject(OrderServiceInterface) private readonly orders: OrderServiceInterface,
    @Inject(CommerceNavigationInterface) private readonly navigation: CommerceNavigationInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {}

  async loader(args: Parameters<CheckoutControllerInterface['loader']>[0]): Promise<OrderEntity> {
    const order = await this.orders.get(args.params.uuid, args.signal);

    return structuredClone(order);
  }

  async action(args: Parameters<CheckoutControllerInterface['action']>[0]): Promise<void> {
    try {
      const email = args.payload.email.trim();

      if (!isEmail(email) || email.length > 254) throw new Error('Укажите корректный email.');

      if (this.email !== null && this.email !== email) this.commandId = crypto.randomUUID();

      this.email = email;
      const result = await this.orders.confirm(args.params.uuid, { commandId: this.commandId, email }, args.signal);

      args.signal.throwIfAborted();
      this.navigation.go(`/orders/${result.order.uuid}#access=${result.accessToken}`);
    } catch (error) {
      if (args.signal.aborted) throw error;

      this.notifications.show({
        status: 'destructive',
        placement: 'top-center',
        autoClose: true,
        title: 'Не удалось подтвердить заказ',
        description: 'Проверьте email и попробуйте ещё раз. При повторе заказ не создаётся заново.',
      });
      throw error;
    }
  }
}
