import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SignInRoute } from '@library/navigation';
import { SignInController } from '../classes/controller/sign-in/sign-in.controller';
import { AuthenticationRequiredService } from '../classes/service/authentication-required/authentication-required.service';

test('dialog opens once, closes, unsubscribes and isolates instances', () => {
  const process = new AuthenticationRequiredService();
  const other = new AuthenticationRequiredService();
  let updates = 0;
  const unsubscribe = process.subscribe(() => {
    updates++;
  });

  process.open();
  process.open();
  assert.equal(process.getSnapshot(), true);
  assert.equal(other.getSnapshot(), false);
  assert.equal(updates, 1);
  process.close();
  assert.equal(process.getSnapshot(), false);
  assert.equal(updates, 2);
  unsubscribe();
  process.open();
  assert.equal(updates, 2);
});

test('sign-in closes the dialog before navigation starts and does not wait for the destination', async () => {
  const process = new AuthenticationRequiredService();
  const destinations: unknown[] = [];
  const openedAtNavigation: boolean[] = [];
  let finish!: () => void;
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const controller = new SignInController(
    {
      to: (href, options) => {
        destinations.push({ href, options });
        openedAtNavigation.push(process.getSnapshot());

        return pending;
      },
    },
    process,
  );

  process.open();
  const action = controller.action();

  try {
    assert.equal(process.getSnapshot(), false);
    assert.deepEqual(destinations, [{ href: SignInRoute, options: { saveCurrentLocation: true } }]);
    assert.deepEqual(openedAtNavigation, [false]);
  } finally {
    finish();
    await action;
  }
});

test('navigation failure propagates without reopening the dismissed dialog', async () => {
  const process = new AuthenticationRequiredService();
  const failure = new Error('Navigation failed');
  const controller = new SignInController(
    {
      to: async () => {
        throw failure;
      },
    },
    process,
  );

  process.open();
  await assert.rejects(controller.action(), failure);
  assert.equal(process.getSnapshot(), false);
});
