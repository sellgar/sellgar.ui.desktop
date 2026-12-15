import type { OtpChallengeEntity } from '../../../otp';
import type { AuthenticationResultEntity } from '../../domain/authentication-result.entity';
import type { SocketTicketEntity } from '../../domain/socket-ticket.entity';
import type { LoginInput } from '../../input/login.input';

export abstract class AuthenticationGatewayInterface {
  abstract signOut(signal?: AbortSignal): Promise<void>;

  abstract login(input: LoginInput, signal?: AbortSignal): Promise<void>;

  abstract issueSocketTicket(signal?: AbortSignal): Promise<SocketTicketEntity>;

  abstract requestCode(login: string, signal?: AbortSignal): Promise<OtpChallengeEntity>;

  abstract verifyCode(requestId: string, code: string, signal?: AbortSignal): Promise<AuthenticationResultEntity>;

  abstract setPassword(requestId: string, password: string, signal?: AbortSignal): Promise<void>;
}
