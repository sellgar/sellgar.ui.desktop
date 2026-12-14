import { ProfileEntity } from '../../domain/profile.entity';

export abstract class ProfileGatewayInterface {
  abstract get(signal?: AbortSignal): Promise<ProfileEntity>;
}
