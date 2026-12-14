import type { OtpChallengeEntity } from '../../../otp';
import type { AuthenticationResultEntity } from '../../domain/authentication-result.entity';

export abstract class AuthenticationGatewayInterface {
  abstract requestCode(login: string, signal?: AbortSignal): Promise<OtpChallengeEntity>;

  abstract verifyCode(requestId: string, code: string, signal?: AbortSignal): Promise<AuthenticationResultEntity>;

  abstract setPassword(requestId: string, password: string, signal?: AbortSignal): Promise<void>;
}
