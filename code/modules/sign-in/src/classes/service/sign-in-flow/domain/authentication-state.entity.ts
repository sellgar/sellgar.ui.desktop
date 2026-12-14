import type { OtpChallengeEntity } from '@library/domain';

export class AuthenticationStateEntity {
  step: 'email' | 'code' | 'password' | 'set_password' = 'email';

  login = '';

  challenge: OtpChallengeEntity | null = null;
}
