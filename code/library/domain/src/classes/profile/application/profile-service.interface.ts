import { ProfileEntity } from '../domain/profile.entity';
import type { UpdateProfileInput } from '../data/gateway/input/update-profile.input';

export abstract class ProfileServiceInterface {
  abstract get(signal?: AbortSignal): Promise<ProfileEntity>;

  abstract update(input: UpdateProfileInput, signal?: AbortSignal): Promise<ProfileEntity>;
}
