import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { HttpException } from '@sellgar/app';
import { ProfileEntity } from '@library/domain';

import { ApplicationStore } from '../../../../../../../library/sellgar.app.ui/core/application/store/application-store/application-store';
import { ProfileController } from '../profile.controller';
import { ProfileControllerInterface } from '../profile-controller.interface';

test('profile editing uses the application snapshot and revalidates only its controller after saving', async () => {
  const store = new ApplicationStore();
  const previous = Object.assign(new ProfileEntity(), { user: { uuid: 'user' }, person: null });
  const saved = Object.assign(new ProfileEntity(), { ...previous, person: { uuid: 'person', name: 'Анна' } });
  store.set(ProfileEntity, previous);
  const signal = new AbortController().signal;
  const events: string[] = [];
  const controller = new ProfileController(
    {
      update: async (input, receivedSignal) => {
        assert.deepEqual(input, { name: 'Анна' });
        assert.equal(receivedSignal, signal);
        events.push('save');
        return saved;
      },
    } as never,
    store,
    {
      revalidate: async (token) => {
        assert.equal(token, ProfileControllerInterface);
        assert.equal(store.get(ProfileEntity), saved);
        events.push('revalidate');
      },
    } as never,
    {
      show: () => {
        events.push('notify');
      },
    } as never,
  );
  assert.equal(await controller.loader({ signal } as never), null);
  await controller.action({ payload: { name: 'Анна' }, signal } as never);
  assert.equal(await controller.loader({ signal } as never), saved.person);
  assert.deepEqual(events, ['save', 'revalidate', 'notify']);
});

test('a failed update preserves the current profile and exposes a form error', async () => {
  const store = new ApplicationStore();
  const profile = Object.assign(new ProfileEntity(), { user: { uuid: 'user' }, person: null });
  store.set(ProfileEntity, profile);
  const controller = new ProfileController(
    {
      update: async () => {
        throw new HttpException('Unavailable', 503);
      },
    } as never,
    store,
    { revalidate: () => assert.fail('Unexpected revalidation') } as never,
    { show: () => assert.fail('Unexpected success') } as never,
  );
  const result = await controller.action({ payload: { name: 'Анна' }, signal: new AbortController().signal } as never);
  assert.ok(result !== true && result.error.message);
  assert.equal(store.get(ProfileEntity), profile);
});

test('a cancelled update cannot restore profile data after logout', async () => {
  const store = new ApplicationStore();
  const abort = new AbortController();
  const controller = new ProfileController(
    {
      update: async () => {
        store.clear();
        abort.abort(new Error('Signed out'));
        return Object.assign(new ProfileEntity(), { user: { uuid: 'old-user' }, person: null });
      },
    } as never,
    store,
    { revalidate: () => assert.fail('Unexpected revalidation') } as never,
    { show: () => assert.fail('Unexpected notification') } as never,
  );
  await assert.rejects(controller.action({ payload: { name: 'Анна' }, signal: abort.signal } as never));
  assert.equal(store.has(ProfileEntity), false);
});
