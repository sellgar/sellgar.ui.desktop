import { OtpProcessInterface } from '@widget/otp';

import type { AuthenticationStateEntity } from './domain/authentication-state.entity';

export abstract class SignInFlowServiceInterface extends OtpProcessInterface {
  abstract getSnapshot(): AuthenticationStateEntity;

  abstract requestCode(login: string, signal?: AbortSignal): Promise<void>;

  abstract showPassword(): void;

  abstract showCode(): void;

  abstract changeEmail(): void;

  abstract setPassword(password: string, signal?: AbortSignal): Promise<void>;
}
