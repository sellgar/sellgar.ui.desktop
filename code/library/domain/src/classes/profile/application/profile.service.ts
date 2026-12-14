import { Inject, Injectable } from '@sellgar/app';

import { ProfileGatewayInterface } from '../data/gateway/profile-gateway.interface';
import { ProfileServiceInterface } from './profile-service.interface';

@Injectable()
export class ProfileService implements ProfileServiceInterface {
  constructor(@Inject(ProfileGatewayInterface) private readonly gateway: ProfileGatewayInterface) {}

  get(signal?: AbortSignal) {
    return this.gateway.get(signal);
  }
}
