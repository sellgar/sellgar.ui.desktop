import { type ClassConstructor, plainToInstance } from 'class-transformer';
import { validateOrReject } from 'class-validator';

import { Inject, Injectable } from '@sellgar/app';

import { ConfigInterface } from '../../../../infrastructure/config/config.interface';
import { resolveGatewayUrl } from '../../../../infrastructure/config/gateway-url';
import { HttpClientInterface } from '../../../../infrastructure/http-client/http-client.interface';
import { OtpChallengeEntity } from '../../../otp';
import { AuthenticationResultEntity } from '../../domain/authentication-result.entity';
import { SocketTicketEntity } from '../../domain/socket-ticket.entity';
import type { LoginInput } from '../../input/login.input';
import { AuthenticationGatewayInterface } from './authentication-gateway.interface';
import { LoginDto } from './dto/login.dto';
import { RequestCodeDto } from './dto/request-code.dto';
import { SetPasswordDto } from './dto/set-password.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';

@Injectable()
export class AuthenticationGateway implements AuthenticationGatewayInterface {
  constructor(
    @Inject(ConfigInterface) private readonly config: ConfigInterface,
    @Inject(HttpClientInterface) private readonly http: HttpClientInterface,
  ) {}

  async signOut(signal?: AbortSignal): Promise<void> {
    await this.request('logout', {}, signal);
  }

  async login(input: LoginInput, signal?: AbortSignal): Promise<void> {
    await this.request('login', await this.validated(LoginDto, input), signal);
  }

  async issueSocketTicket(signal?: AbortSignal): Promise<SocketTicketEntity> {
    return this.validated(SocketTicketEntity, await this.request('socket-ticket', {}, signal));
  }

  async requestCode(login: string, signal?: AbortSignal): Promise<OtpChallengeEntity> {
    const dto = await this.validated(RequestCodeDto, { login });

    return this.validated(OtpChallengeEntity, await this.request('code', dto, signal));
  }

  async verifyCode(requestId: string, code: string, signal?: AbortSignal): Promise<AuthenticationResultEntity> {
    const dto = await this.validated(VerifyCodeDto, { requestId, code });

    return this.validated(AuthenticationResultEntity, await this.request('code/verify', dto, signal));
  }

  async setPassword(requestId: string, password: string, signal?: AbortSignal): Promise<void> {
    const dto = await this.validated(SetPasswordDto, { requestId, password });

    await this.request('password', dto, signal);
  }

  private request(path: string, body: object, signal?: AbortSignal): Promise<unknown> {
    return this.http.request(resolveGatewayUrl(`/v1/auth/${path}`, this.config.getGatewayUrl()), {
      method: 'POST',
      withSession: true,
      body,
      signal,
    });
  }

  private async validated<T extends object>(type: ClassConstructor<T>, input: unknown): Promise<T> {
    const value = plainToInstance(type, input, { excludeExtraneousValues: true });

    await validateOrReject(value);

    return value;
  }
}
