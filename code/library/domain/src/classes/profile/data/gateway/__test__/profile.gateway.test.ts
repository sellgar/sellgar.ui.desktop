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
