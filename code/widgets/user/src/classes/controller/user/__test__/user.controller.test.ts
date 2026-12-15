import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SignInRoute } from '@library/navigation';

import { UserController } from '../user.controller';

const setup = (signOut: (signal?: AbortSignal) => Promise<void>) => {
  const events: unknown[] = [];
  const controller = new UserController(
    { signOut } as never,
    { clear: () => events.push('clear') } as never,
    { setAnonymous: () => events.push('anonymous') } as never,
    {
      to: async (token: unknown, options: unknown) => {
        events.push({ token, options });
      },
    } as never,
  );

  return { controller, events };
};

test('sign-in uses framework navigation and preserves the current location', async () => {
  const { controller, events } = setup(async () => assert.fail('Unexpected sign-out'));

  await controller.action({ payload: 'sign-in', signal: new AbortController().signal } as never);
  assert.deepEqual(events, [{ token: SignInRoute, options: { saveCurrentLocation: true } }]);
});

test('sign-out keeps the profile until the server completes, then clears it before changing session', async () => {
  let finish!: () => void;
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const signal = new AbortController().signal;
  const { controller, events } = setup(async (operationSignal) => {
    assert.equal(operationSignal, signal);
    events.push('request');
    await pending;
  });
  const action = controller.action({ payload: 'sign-out', signal } as never);

  assert.deepEqual(events, ['request']);
  finish();
  await action;
  assert.deepEqual(events, ['request', 'clear', 'anonymous']);
});

test('failed sign-out preserves the application store and authenticated session', async () => {
  const failure = new Error('Gateway unavailable');
  const { controller, events } = setup(async () => {
    throw failure;
  });

  await assert.rejects(
    controller.action({ payload: 'sign-out', signal: new AbortController().signal } as never),
    failure,
  );
  assert.deepEqual(events, []);
});

test('cancelled actions cannot clear the profile or change the session', async () => {
  const cancellation = new AbortController();
  const { controller, events } = setup(async () => {
    cancellation.abort();
  });

  await assert.rejects(controller.action({ payload: 'sign-out', signal: cancellation.signal } as never));
  assert.deepEqual(events, []);
  await assert.rejects(controller.action({ payload: 'sign-in', signal: cancellation.signal } as never));
  assert.deepEqual(events, []);
});
