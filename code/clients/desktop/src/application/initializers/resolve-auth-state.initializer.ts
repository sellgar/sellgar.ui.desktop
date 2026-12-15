import {
  type ApplicationInitializerInterface,
  ApplicationStoreInterface,
  Initializer,
  Inject,
  type RuntimeContextInterface,
  UnauthorizedException,
} from '@sellgar/app';

import { ProfileEntity, ProfileServiceInterface } from '@library/domain';

@Initializer()
export class ResolveAuthStateInitializer implements ApplicationInitializerInterface {
  constructor(
    @Inject(ProfileServiceInterface) private readonly profiles: Pick<ProfileServiceInterface, 'get'>,
    @Inject(ApplicationStoreInterface) private readonly store: ApplicationStoreInterface,
  ) {}

  async execute(context: RuntimeContextInterface): Promise<void> {
    if (!this.store.has(ProfileEntity)) {
      try {
        const profile = await this.profiles.get(context.signal);

        if (context.signal.aborted) return;

        this.store.set(ProfileEntity, profile);
      } catch (error) {
        if (context.signal.aborted) return;

        if (!(error instanceof UnauthorizedException)) throw error;

        this.store.set<ProfileEntity | undefined>(ProfileEntity, undefined);
      }
    }

    if (this.store.get(ProfileEntity)) context.session.setAuthenticated();
    else context.session.setAnonymous();
  }
}
