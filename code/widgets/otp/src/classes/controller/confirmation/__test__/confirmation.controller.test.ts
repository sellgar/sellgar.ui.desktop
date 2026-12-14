import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { HttpException } from '@sellgar/app';

import { ConfirmationController } from '../confirmation.controller';

const signal = new AbortController().signal;
const challenge = { requestId: 'x'.repeat(43), expiresAt: '2099-01-01T00:00:00Z', retryAt: '2098-01-01T00:00:00Z' };

test('OTP widget delegates verification to its supplied process without account or navigation rules', async () => {
  let received: string | undefined;
  const controller = new ConfirmationController({ revalidate: async () => assert.fail('Unexpected loader refresh') });
  const process = {
    getChallenge: () => challenge,
    verify: async (code: string) => {
      received = code;
    },
    resend: async () => assert.fail('Unexpected resend'),
  };

  await controller.action({ signal, payload: { action: 'verify', code: '123456' }, props: { process } } as never);
  assert.equal(received, '123456');
});

test('resend updates the widget loader after the process has replaced its challenge', async () => {
  const events: string[] = [];
  const controller = new ConfirmationController({
    revalidate: async () => {
      events.push('revalidate');
    },
  });
  const process = {
    getChallenge: () => challenge,
    verify: async () => undefined,
    resend: async () => {
      events.push('resend');
    },
  };

  await controller.action({ signal, payload: { action: 'resend' }, props: { process } } as never);
  assert.deepEqual(events, ['resend', 'revalidate']);
});

test('invalid code and expired confirmation are presented as form errors', async () => {
  const controller = new ConfirmationController({ revalidate: async () => undefined });

  for (const status of [400, 410, 429]) {
    const process = {
      getChallenge: () => challenge,
      verify: async () => {
        throw new HttpException('', status);
      },
      resend: async () => undefined,
    };
    const result = await controller.action({
      signal,
      payload: { action: 'verify', code: '123456' },
      props: { process },
    } as never);

    assert.equal(result?.error.type, 'server');
    assert.ok(result?.error.message);
  }
});
