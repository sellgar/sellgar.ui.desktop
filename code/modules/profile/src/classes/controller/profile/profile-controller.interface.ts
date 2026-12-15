import type { ControllerArgs, WithPayload } from '@sellgar/app';

import type { PersonEntity, UpdateProfileInput } from '@library/domain';

import type { SaveProfileResult } from './result/save-profile.result';

export abstract class ProfileControllerInterface {
  abstract loader(args: ControllerArgs): Promise<PersonEntity | null>;
  abstract action(args: ControllerArgs<WithPayload<UpdateProfileInput>>): Promise<SaveProfileResult | true>;
}
