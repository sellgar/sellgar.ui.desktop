import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ProfileEntity } from '../../../domain/profile.entity';
import { ProfileGateway } from '../profile.gateway';

const uuid = '00000000-0000-4000-8000-000000000001';
const setup = (response: unknown) =>
  new ProfileGateway(
    { getGatewayUrl: () => 'http://gateway.test' } as never,
    {
      request: async (url, input) => {
        assert.equal(url.toString(), 'http://gateway.test/v1/auth/profile');
        assert.equal(input.withSession, true);
        assert.equal(input.method, 'GET');

        return response;
      },
    } as never,
    { run: (_options, operation) => operation({ signal: new AbortController().signal }) } as never,
  );

test('reads the current profile and strips credentials at the HTTP boundary', async () => {
  const profile = await setup({ user: { uuid, password: 'secret' }, person: null, ownerUuid: uuid }).get();

  assert.ok(profile instanceof ProfileEntity);
  assert.deepEqual({ ...profile.user }, { uuid });
  assert.equal(profile.person, null);
  assert.equal('ownerUuid' in profile, false);
});

test('validates account identity and the complete nullable person contract', async () => {
  for (const value of [
    {},
    { user: { uuid: 'bad' }, person: null },
    { user: { uuid } },
    { user: { uuid }, person: {} },
  ]) {
    await assert.rejects(setup(value).get());
  }
  const person = { uuid, name: null, surname: null, patronymic: null, birthday: null, sex: null };
  const profile = await setup({ user: { uuid }, person }).get();

  assert.deepEqual({ ...profile.person }, person);
});

test('updates profile fields through one session-bound PATCH without sending identity fields', async () => {
  const signal = new AbortController().signal;
  let requests = 0;
  const person = {
    uuid,
    name: 'Анна',
    surname: null,
    patronymic: null,
    birthday: '2000-02-29T00:00:00.000Z',
    sex: null,
  };
  const gateway = new ProfileGateway(
    { getGatewayUrl: () => 'http://gateway.test' } as never,
    {
      request: async (url, input) => {
        requests++;
        assert.equal(url.toString(), 'http://gateway.test/v1/auth/profile');
        assert.equal(input.method, 'PATCH');
        assert.equal(input.withSession, true);
        assert.equal(input.signal.aborted, false);
        assert.deepEqual(JSON.parse(JSON.stringify(input.body)), {
          name: 'Анна',
          surname: null,
          birthday: '2000-02-29',
        });
        return { user: { uuid }, person };
      },
    } as never,
    {
      run: (options, operation) => {
        assert.equal(options.scope, 'profile:update');
        return operation({ signal });
      },
    } as never,
  );
  const profile = await gateway.update(
    { name: ' Анна ', surname: ' ', birthday: '2000-02-29', accountUuid: 'forged' } as never,
    signal,
  );
  assert.equal(profile.person?.name, 'Анна');
  assert.equal(requests, 1);
});

test('invalid profile changes never reach HTTP', async () => {
  const gateway = setup({});
  for (const input of [
    { name: 'a'.repeat(257) },
    { birthday: '2025-02-29' },
    { birthday: '2000-01-01T12:00:00Z' },
    { sex: 'other' },
    { surname: 42 },
  ])
    await assert.rejects(gateway.update(input as never));
});
