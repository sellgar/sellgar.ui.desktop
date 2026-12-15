import { Inject, Injectable } from '@sellgar/app';

import { AuthenticationGatewayInterface } from '../data/gateway/authentication-gateway.interface';
import type { LoginInput } from '../input/login.input';
import { AuthenticationServiceInterface } from './authentication-service.interface';

@Injectable()
export class AuthenticationService implements AuthenticationServiceInterface {
  constructor(@Inject(AuthenticationGatewayInterface) private readonly gateway: AuthenticationGatewayInterface) {}

  signOut(signal?: AbortSignal) {
    return this.gateway.signOut(signal);
  }

  login(input: LoginInput, signal?: AbortSignal) {
    return this.gateway.login(input, signal);
  }

  issueSocketTicket(signal?: AbortSignal) {
    return this.gateway.issueSocketTicket(signal);
  }

  requestCode(login: string, signal?: AbortSignal) {
    return this.gateway.requestCode(login, signal);
  }

  verifyCode(requestId: string, code: string, signal?: AbortSignal) {
    return this.gateway.verifyCode(requestId, code, signal);
  }

  setPassword(requestId: string, password: string, signal?: AbortSignal) {
    return this.gateway.setPassword(requestId, password, signal);
  }
}
