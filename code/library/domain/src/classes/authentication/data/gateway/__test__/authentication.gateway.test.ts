import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { AuthenticationGateway } from '../authentication.gateway';

const requestId = 'x'.repeat(43);
const challenge = { requestId, expiresAt: '2099-01-01T00:00:00Z', retryAt: '2098-01-01T00:00:00Z' };
const setup = (request: (...args: any[]) => Promise<unknown>) =>
  new AuthenticationGateway({ getGatewayUrl: () => 'http://gateway.test' } as never, { request } as never);

test('sign-out awaits the session transport and propagates request failures', async () => {
  const signal = new AbortController().signal;
  const gateway = setup(async (url, input) => {
    assert.equal(url.toString(), 'http://gateway.test/v1/auth/logout');
    assert.equal(input.method, 'POST');
    assert.equal(input.withSession, true);
    assert.equal(input.signal, signal);
    assert.deepEqual(input.body, {});

    return { loggedOut: true };
  });

  await gateway.signOut(signal);
  const failure = new Error('Logout unavailable');

  await assert.rejects(
    setup(async () => {
      throw failure;
    }).signOut(signal),
    failure,
  );
});

test('authentication sends a validated challenge request through the session transport', async () => {
  const gateway = setup(async (url, input) => {
    assert.equal(url.toString(), 'http://gateway.test/v1/auth/code');
    assert.equal(input.withSession, true);
    assert.deepEqual({ ...input.body }, { login: 'buyer@example.org' });

    return { ...challenge, internalSecret: 'must-not-escape' };
  });

  assert.deepEqual({ ...(await gateway.requestCode('buyer@example.org')) }, challenge);
});

test('invalid email and malformed OTP are rejected before HTTP', async () => {
  const gateway = setup(async () => assert.fail('Invalid input reached HTTP'));

  await assert.rejects(gateway.requestCode('not-an-email'));
  await assert.rejects(gateway.verifyCode(requestId, '12'));
  await assert.rejects(gateway.setPassword(requestId, 'short'));
});

test('malformed challenges and missing password grants are rejected at the external boundary', async () => {
  await assert.rejects(setup(async () => ({ ...challenge, requestId: 'uuid' })).requestCode('buyer@example.org'));
  await assert.rejects(setup(async () => ({ step: 'set_password' })).verifyCode(requestId, '123456'));
  await assert.rejects(setup(async () => ({ step: 'unknown' })).verifyCode(requestId, '123456'));
});

test('successful OTP login does not require a password grant', async () => {
  const result = await setup(async () => ({ step: 'authenticated' })).verifyCode(requestId, '123456');

  assert.equal(result.step, 'authenticated');
});
