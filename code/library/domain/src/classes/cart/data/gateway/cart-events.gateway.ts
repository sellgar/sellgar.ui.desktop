import { plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Inject, Injectable } from '@sellgar/app';

import { type SocketIOConnectionInterface, SocketIOConnectionsInterface } from '@library/socket-io';

import { ConfigInterface } from '../../../../infrastructure/config/config.interface.ts';
import { AuthenticationServiceInterface } from '../../../authentication/index.ts';
import { CartEntity } from '../../domain/cart.entity.ts';
import { CartEventsGatewayInterface } from './cart-events-gateway.interface.ts';

@Injectable()
export class CartEventsGateway implements CartEventsGatewayInterface {
  private readonly connection: SocketIOConnectionInterface;

  constructor(
    @Inject(ConfigInterface) private readonly config: ConfigInterface,
    @Inject(AuthenticationServiceInterface) authentication: AuthenticationServiceInterface,
    @Inject(SocketIOConnectionsInterface) connections: SocketIOConnectionsInterface,
  ) {
    this.connection = connections.get(config.getSocketGatewayUrl(), {
      addTrailingSlash: false,
      auth: (callback) => {
        void authentication
          .issueSocketTicket()
          .then(({ ticket }) => callback({ ticket }))
          .catch(() => callback({}));
      },
      forceNew: true,
      path: '/socket.io/carts',
      transports: ['websocket'],
      withCredentials: true,
    });
  }

  subscribe(changed: (cart: CartEntity) => void | Promise<void>): () => Promise<void> {
    const subscriptions = ['cart.created', 'cart.updated', 'cart.closed', 'cart.projection.updated'].map((eventType) =>
      this.connection.subscribeDelivery(eventType, async (value, delivery) => {
        if (delivery.channel !== 'carts') throw new Error('Invalid Cart channel');

        // Retained v1 notifications predate snapshots; initial loading already covers them.
        if (delivery.schemaVersion === 1) return;

        if (delivery.schemaVersion !== 2) throw new Error('Unsupported Cart snapshot schema');

        const cart = plainToInstance(CartEntity, value, { excludeExtraneousValues: true });

        await validateOrReject(cart);

        for (const item of cart.items) {
          item.imageUrl = item.image ? this.config.getImageUrl(item.image.path, item.image.source) : null;
        }

        await changed(cart);
      }),
    );

    return async () => {
      await Promise.all(subscriptions.map((subscription) => subscription.dispose()));
    };
  }
}
