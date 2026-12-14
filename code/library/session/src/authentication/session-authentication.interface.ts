import type { VisitorSession } from '../index';

export abstract class SessionAuthenticationInterface {
  abstract refresh(signal?: AbortSignal): Promise<VisitorSession | undefined>;

  abstract login(input: { login: string; password: string }, signal?: AbortSignal): Promise<VisitorSession>;
}
