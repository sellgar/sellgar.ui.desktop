import { ProfileEntity } from '../../domain/profile.entity';
import type { UpdateProfileInput } from './input/update-profile.input';

export abstract class ProfileGatewayInterface {
  abstract get(signal?: AbortSignal): Promise<ProfileEntity>;

  abstract update(input: UpdateProfileInput, signal?: AbortSignal): Promise<ProfileEntity>;
}
