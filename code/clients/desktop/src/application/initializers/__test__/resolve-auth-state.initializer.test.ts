import 'reflect-metadata';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { plainToInstance } from 'class-transformer';

import { UnauthorizedException } from '@sellgar/app';

import { PersonEntity, ProfileEntity, UserEntity } from '@library/domain';

import { SessionRuntimeState } from '../../../../../../library/sellgar.app.ui/core/application/session/session-runtime-state';
import { ApplicationStore } from '../../../../../../library/sellgar.app.ui/core/application/store/application-store';
import { TransferSession } from '../../../../../../library/sellgar.app.ui/core/runtime/transfer/transfer-session';
import { ResolveAuthStateInitializer } from '../resolve-auth-state.initializer';

const uuid = '00000000-0000-4000-8000-000000000001';
const profile = () =>
  plainToInstance(ProfileEntity, {
    user: { uuid },
    person: { uuid, name: 'Buyer', surname: null, patronymic: null, birthday: null, sex: null },
  });

for (const authenticated of [true, false]) {
  test(`SSR transfers ${authenticated ? 'a typed profile' : 'anonymous state'} without repeating the browser request`, async () => {
    let requests = 0;
    const server = new TransferSession();
    const store = new ApplicationStore(server.root);
    const session = new SessionRuntimeState(server.root);
    const profiles = {
      get: async () => {
        requests++;
        if (!authenticated) throw new UnauthorizedException('Anonymous');

        return profile();
      },
    };
    const context = { signal: new AbortController().signal, session };

    await new ResolveAuthStateInitializer(profiles, store).execute(context as never);
    assert.equal(requests, 1);
    assert.equal(store.has(ProfileEntity), true);
    const browser = new TransferSession(JSON.parse(JSON.stringify(server.capture())));
    const restored = new ApplicationStore(browser.root);
    const browserSession = new SessionRuntimeState(browser.root);

    await new ResolveAuthStateInitializer(profiles, restored).execute({ ...context, session: browserSession } as never);
    assert.equal(requests, 1);
    assert.equal(browserSession.phase, authenticated ? 'authenticated' : 'anonymous');
    if (authenticated) {
      const value = restored.get(ProfileEntity)!;

      assert.ok(value instanceof ProfileEntity);
      assert.ok(value.user instanceof UserEntity);
      assert.ok(value.person instanceof PersonEntity);
      assert.equal(value.person.name, 'Buyer');
    } else assert.equal(restored.get(ProfileEntity), undefined);
  });
}

test('profile outage fails initialization without caching an anonymous result', async () => {
  const store = new ApplicationStore();
  const failure = new Error('Gateway unavailable');
  const initializer = new ResolveAuthStateInitializer(
    {
      get: async () => {
        throw failure;
      },
    },
    store,
  );

  await assert.rejects(
    initializer.execute({ signal: new AbortController().signal, session: new SessionRuntimeState() } as never),
    (error) => error === failure,
  );
  assert.equal(store.has(ProfileEntity), false);
});
