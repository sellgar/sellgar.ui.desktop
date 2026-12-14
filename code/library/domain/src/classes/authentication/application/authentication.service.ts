import { Inject, Injectable } from '@sellgar/app';

import { AuthenticationGatewayInterface } from '../data/gateway/authentication-gateway.interface';
import { AuthenticationServiceInterface } from './authentication-service.interface';

@Injectable()
export class AuthenticationService implements AuthenticationServiceInterface {
  constructor(@Inject(AuthenticationGatewayInterface) private readonly gateway: AuthenticationGatewayInterface) {}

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
