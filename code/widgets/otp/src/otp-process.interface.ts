import type { OtpChallengeEntity } from '@library/domain';

export abstract class OtpProcessInterface {
  abstract getChallenge(): OtpChallengeEntity;

  abstract verify(code: string, signal?: AbortSignal): Promise<void>;

  abstract resend(signal?: AbortSignal): Promise<void>;
}
