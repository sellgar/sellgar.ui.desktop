import { Inject, Injectable } from '@sellgar/app';
import { ApplicationStateInterface } from '@sellgar/app/next';

import type { VisitorSession } from '@library/session';

import { parseVisitorSession } from './parse-visitor-session';
import { SessionService } from './session.service';

@Injectable()
export class SessionState extends ApplicationStateInterface<VisitorSession | null> {
  static readonly key = 'session';

  static deserialize(input: unknown): VisitorSession | null {
    return input === null ? null : parseVisitorSession(input);
  }

  constructor(@Inject(SessionService) private readonly sessions: SessionService) {
    super();
  }

  getSnapshot = () => this.sessions.getCurrent() ?? null;

  subscribe = (listener: () => void) => this.sessions.subscribe(listener);

  hydrate(snapshot: VisitorSession | null): void {
    this.sessions.hydrate(snapshot);
  }

  serialize(): unknown {
    return this.getSnapshot();
  }
}
