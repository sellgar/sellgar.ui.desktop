import { Guard, GuardInterface, Inject, SessionRuntimeStateInterface } from '@sellgar/app';

@Guard()
export class CustomerSessionGuard extends GuardInterface<unknown> {
  constructor(@Inject(SessionRuntimeStateInterface) private readonly session: SessionRuntimeStateInterface) {
    super();
  }

  execute(): boolean {
    return this.session.phase === 'authenticated';
  }
}
