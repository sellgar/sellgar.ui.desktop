import { ProfileEntity } from '../domain/profile.entity';

export abstract class ProfileServiceInterface {
  abstract get(signal?: AbortSignal): Promise<ProfileEntity>;
}
