import { isEmail, isPhoneNumber } from 'class-validator';

import { Controller, Inject, NotificationServiceInterface } from '@sellgar/app';

import { type OrderEntity, OrderServiceInterface } from '@library/domain';

import { CommerceNavigationInterface } from '../../../../infrastructure/commerce-navigation.interface';
import { CheckoutControllerInterface } from './checkout-controller.interface';

@Controller()
export class CheckoutController implements CheckoutControllerInterface {
  private commandId = crypto.randomUUID();

  private email: string | null = null;

  private phone: string | null = null;

  constructor(
    @Inject(OrderServiceInterface) private readonly orders: OrderServiceInterface,
    @Inject(CommerceNavigationInterface) private readonly navigation: CommerceNavigationInterface,
    @Inject(NotificationServiceInterface) private readonly notifications: NotificationServiceInterface,
  ) {}

  async loader(args: Parameters<CheckoutControllerInterface['loader']>[0]): Promise<OrderEntity> {
    const order = await this.orders.get(args.params.externalUuid, args.signal);

    return structuredClone(order);
  }

  async action(args: Parameters<CheckoutControllerInterface['action']>[0]): Promise<void> {
    let destination: string;

    try {
      const email = args.payload.email.trim();
      const phone = args.payload.phone.replace(/[\s()-]/g, '');

      if (!isEmail(email) || email.length > 254) throw new Error('Укажите корректный email.');

      if (!isPhoneNumber(phone) || phone.length > 16) throw new Error('Укажите корректный телефон.');

      if (this.email !== null && (this.email !== email || this.phone !== phone)) this.commandId = crypto.randomUUID();

      this.email = email;
      this.phone = phone;
      const result = await this.orders.confirm(
        args.params.externalUuid,
        { commandId: this.commandId, email, phone },
        args.signal,
      );

      args.signal.throwIfAborted();
      destination = `/orders/${result.order.externalUuid}?access=${encodeURIComponent(result.accessToken)}`;
    } catch (error) {
      if (args.signal.aborted) throw error;

      this.notifications.show({
        status: 'destructive',
        placement: 'top-center',
        autoClose: true,
        title: 'Не удалось подтвердить заказ',
        description:
          'Оформление не завершено. Проверьте доступность товаров в корзине или повторите попытку. Повтор не создаст второй заказ.',
      });
      throw error;
    }

    await this.navigation.to(destination);
  }
}
