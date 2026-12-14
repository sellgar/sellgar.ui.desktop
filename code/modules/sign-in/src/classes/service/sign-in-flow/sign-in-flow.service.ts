import {
  ApplicationStoreInterface,
  Inject,
  Injectable,
  RevalidateServiceInterface,
  SessionRuntimeStateInterface,
} from '@sellgar/app';

import { AuthenticationServiceInterface, ProfileEntity, ProfileServiceInterface } from '@library/domain';

import { AuthenticationControllerInterface } from '../../controller/authentication/authentication-controller.interface';
import { AuthenticationStateEntity } from './domain/authentication-state.entity';
import { SignInFlowServiceInterface } from './sign-in-flow-service.interface';

@Injectable()
export class SignInFlowService implements SignInFlowServiceInterface {
  private state = new AuthenticationStateEntity();

  constructor(
    @Inject(AuthenticationServiceInterface) private readonly authentication: AuthenticationServiceInterface,
    @Inject(ProfileServiceInterface) private readonly profiles: ProfileServiceInterface,
    @Inject(ApplicationStoreInterface) private readonly store: ApplicationStoreInterface,
    @Inject(SessionRuntimeStateInterface) private readonly session: SessionRuntimeStateInterface,
    @Inject(RevalidateServiceInterface) private readonly revalidation: RevalidateServiceInterface,
  ) {}

  getSnapshot(): AuthenticationStateEntity {
    return { ...this.state };
  }

  getChallenge() {
    if (!this.state.challenge) throw new Error('OTP confirmation has not been requested');

    return this.state.challenge;
  }

  async requestCode(login: string, signal?: AbortSignal): Promise<void> {
    const normalized = login.trim().toLowerCase();
    const challenge = await this.authentication.requestCode(normalized, signal);

    this.state = { step: 'code', login: normalized, challenge };
  }

  async resend(signal?: AbortSignal): Promise<void> {
    this.state = { ...this.state, challenge: await this.authentication.requestCode(this.state.login, signal) };
  }

  async verify(code: string, signal?: AbortSignal): Promise<void> {
    const result = await this.authentication.verifyCode(this.getChallenge().requestId, code, signal);

    if (result.step === 'authenticated') {
      await this.complete(signal);

      return;
    }

    this.state = { ...this.state, step: 'set_password', challenge: null };
    this.passwordRequestId = result.requestId!;
    await this.revalidation.revalidate(AuthenticationControllerInterface, { signal });
  }

  private passwordRequestId: string | null = null;

  showPassword(): void {
    this.state = { ...this.state, step: 'password' };
  }

  showCode(): void {
    this.state = { ...this.state, step: 'code' };
  }

  changeEmail(): void {
    this.state = new AuthenticationStateEntity();
    this.passwordRequestId = null;
  }

  async setPassword(password: string, signal?: AbortSignal): Promise<void> {
    if (!this.passwordRequestId) throw new Error('Email confirmation is required');

    await this.authentication.setPassword(this.passwordRequestId, password, signal);
    this.passwordRequestId = null;
    await this.complete(signal);
  }

  private async complete(signal?: AbortSignal): Promise<void> {
    const profile = await this.profiles.get(signal);

    if (signal?.aborted) return;

    this.store.set(ProfileEntity, profile);
    this.session.setAuthenticated();
  }
}
