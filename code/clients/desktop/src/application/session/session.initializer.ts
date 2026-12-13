import { ApplicationInitializerInterface, Initializer, type RuntimeContextInterface } from '@sellgar/app';

import { SessionService } from './session.service';

@Initializer()
export class SessionInitializer extends ApplicationInitializerInterface {
  constructor(private readonly sessions: SessionService) {
    super();
  }

  async execute(context: RuntimeContextInterface): Promise<void> {
    if (typeof window === 'undefined') return;

    context.disposables.add(await this.sessions.start(context.signal));
  }
}
