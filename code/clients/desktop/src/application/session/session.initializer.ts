import {
  ApplicationInitializerInterface,
  Initializer,
  SessionRuntimeStateInterface,
  type RuntimeContextInterface,
} from '@sellgar/app';

import { SessionService } from './session.service';

@Initializer()
export class SessionInitializer extends ApplicationInitializerInterface {
  constructor(
    private readonly sessions: SessionService,
    private readonly state: SessionRuntimeStateInterface,
  ) {
    super();
  }

  async execute(context: RuntimeContextInterface): Promise<void> {
    if (typeof window !== 'undefined') context.disposables.add(await this.sessions.start(context.signal));
    const synchronize = () => {
      if (this.sessions.getCurrent()?.userUuid) this.state.setAuthenticated();
      else this.state.setAnonymous();
    };
    synchronize();
    context.disposables.add(this.sessions.subscribe(synchronize));
  }
}
