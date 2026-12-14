import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ProfileEntity } from '@library/domain';

import { SignInFlowService } from '../sign-in-flow.service';

const challenge = { requestId: 'a'.repeat(43), expiresAt: '2099-01-01T00:00:00Z', retryAt: '2098-01-01T00:00:00Z' };
const setup = (step: 'authenticated' | 'set_password') => {
  const events: string[] = [];
  const service = new SignInFlowService(
    {
      login: async () => {},
      issueSocketTicket: async () => {
        throw new Error('Unused');
      },
      requestCode: async (login: string) => {
        events.push(`request:${login}`);

        return challenge;
      },
      verifyCode: async () => ({ step, requestId: challenge.requestId, expiresAt: challenge.expiresAt }),
      setPassword: async (requestId: string) => {
        assert.equal(requestId, challenge.requestId);
        events.push('password');
      },
    },
    {
      get: async () => {
        events.push('profile');

        return Object.assign(new ProfileEntity(), { user: { uuid: 'buyer' }, person: null });
      },
    } as never,
    {
      set: (key, profile) => {
        assert.equal(key, ProfileEntity);
        assert.equal(profile.user.uuid, 'buyer');
        events.push('store');
      },
    } as never,
    {
      setAuthenticated: () => {
        events.push('authenticated');
      },
    } as never,
    {
      revalidate: async () => {
        events.push('revalidate');
      },
    } as never,
  );

  return { service, events };
};

test('a new customer must set a password before session refresh and policy revalidation', async () => {
  const { service, events } = setup('set_password');

  await service.requestCode('Buyer@Example.org');
  assert.equal(service.getSnapshot().step, 'code');
  await service.verify('123456');
  assert.equal(service.getSnapshot().step, 'set_password');
  assert.deepEqual(events, ['request:buyer@example.org', 'revalidate']);
  await service.setPassword('fixture-password');
  assert.deepEqual(events.slice(-4), ['password', 'profile', 'store', 'authenticated']);
});

test('an existing customer enters through OTP without being asked for a password', async () => {
  const { service, events } = setup('authenticated');

  await service.requestCode('buyer@example.org');
  await service.verify('123456');
  assert.deepEqual(events, ['request:buyer@example.org', 'profile', 'store', 'authenticated']);
});

test('switching to password and back preserves the entered email and challenge', async () => {
  const { service } = setup('authenticated');

  await service.requestCode('buyer@example.org');
  service.showPassword();
  assert.equal(service.getSnapshot().step, 'password');
  service.showCode();
  assert.equal(service.getSnapshot().step, 'code');
  assert.equal(service.getChallenge().requestId, challenge.requestId);
});

test('changing email discards the password setup grant', async () => {
  const { service } = setup('set_password');

  await service.requestCode('buyer@example.org');
  await service.verify('123456');
  service.changeEmail();
  assert.equal(service.getSnapshot().step, 'email');
  await assert.rejects(service.setPassword('fixture-password'));
});
