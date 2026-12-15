import { Inject, Injectable } from '@sellgar/app';

import { ProfileGatewayInterface } from '../data/gateway/profile-gateway.interface';
import { ProfileServiceInterface } from './profile-service.interface';
import type { UpdateProfileInput } from '../data/gateway/input/update-profile.input';

@Injectable()
export class ProfileService implements ProfileServiceInterface {
  constructor(@Inject(ProfileGatewayInterface) private readonly gateway: ProfileGatewayInterface) {}

  get(signal?: AbortSignal) {
    return this.gateway.get(signal);
  }

  update(input: UpdateProfileInput, signal?: AbortSignal) {
    return this.gateway.update(input, signal);
  }
}
